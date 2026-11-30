package service

import (
	"cmp"
	"fmt"
	"os"
	"strings"

	"github.com/tektite-tracker/tektite/internal/bundle"
	"github.com/tektite-tracker/tektite/internal/check"
	"github.com/tektite-tracker/tektite/internal/event"
	"github.com/tektite-tracker/tektite/internal/node"
	"github.com/tektite-tracker/tektite/internal/store"
	"github.com/tektite-tracker/tektite/internal/view"
	"github.com/tektite-tracker/tektite/parse"
)

func (s *Service) Show(ref string) (view.ShowDoc, error) {
	snap, err := s.load()
	if err != nil {
		return view.ShowDoc{}, err
	}
	nf, err := snap.Resolve(ref)
	if err != nil {
		return view.ShowDoc{}, fmt.Errorf("show: %w", err)
	}
	return view.BuildShow(snap, nf, s.Now()), nil
}

type DiffDoc struct {
	Diff string `json:"diff"`
	From int    `json:"from"`
	Ref  string `json:"ref"`
	To   int    `json:"to"`
}

func (s *Service) Diff(ref string, from, to int) (DiffDoc, error) {
	snap, err := s.load()
	if err != nil {
		return DiffDoc{}, err
	}
	nf, err := snap.Resolve(ref)
	if err != nil {
		return DiffDoc{}, fmt.Errorf("diff: %w", err)
	}
	st := snap.State(nf.Ref)
	var revs [2]event.Revision
	for i, n := range [2]int{from, to} {
		r, ok := st.RevisionNumbered(n)
		if !ok {
			return DiffDoc{}, newError(KindNotFound, fmt.Sprintf("run `tektite revisions %s` to list them", nf.Ref), "%s has no revision %d", nf.Ref, n)
		}
		revs[i] = r
	}
	text := event.UnifiedDiff(fmt.Sprintf("%s revision %d", nf.Ref, from), fmt.Sprintf("%s revision %d", nf.Ref, to), revs[0].Body, revs[1].Body)
	return DiffDoc{Diff: text, From: from, Ref: nf.Ref, To: to}, nil
}

type ListInput struct {
	Kind   string
	Status string
	Under  string
	All    bool
	Needs  string

	Labels   []string
	Priority []string
	Blocked  bool
	Archived bool
}

func (s *Service) List(in ListInput) ([]view.ListItem, error) {
	snap, err := s.load()
	if err != nil {
		return nil, err
	}
	if in.Archived || in.All {
		snap = snap.IncludeArchived()
	}
	filter := view.ListFilter{Kind: in.Kind, Status: in.Status, All: in.All, Needs: in.Needs, Labels: in.Labels, Priority: in.Priority, Blocked: in.Blocked}
	for _, p := range in.Priority {
		if !node.ValidPriority(p) {
			return nil, &Error{Kind: KindUsage, Msg: fmt.Sprintf("--priority: unknown value %q", p), Hint: "use one of " + strings.Join(node.Priorities, ", ")}
		}
	}
	if in.Needs != "" {
		if !view.ValidNeeds(in.Needs) {
			return nil, &Error{Kind: KindUsage, Msg: fmt.Sprintf("--needs: unknown value %q", in.Needs), Hint: "use one of " + strings.Join(view.NeedsValues, ", ")}
		}
		p, _, err := s.loadPolicy()
		if err != nil {
			return nil, err
		}
		filter.Policy = p
	}
	if in.Under != "" {
		root, err := snap.Resolve(in.Under)
		if err != nil {
			return nil, fmt.Errorf("--under: %w", err)
		}
		filter.UnderRef = root.Ref
	}
	return view.List(snap, filter, s.Now()), nil
}

const defaultEventLimit = 50

type EventsInput struct {
	Actor  string
	Kind   string
	Type   string
	Under  string
	Before string
	Limit  int
	All    bool
}

func (s *Service) Events(in EventsInput) ([]view.EventItem, error) {
	snap, err := s.load()
	if err != nil {
		return nil, err
	}
	if in.All {
		snap = snap.IncludeArchived()
	}
	if in.Limit < 0 {
		return nil, usageError("--limit must not be negative")
	}
	filter := view.EventFilter{Actor: in.Actor, Kind: in.Kind, Type: in.Type, Before: in.Before, Limit: in.Limit}
	if filter.Limit == 0 {
		filter.Limit = defaultEventLimit
	}
	if in.Under != "" {
		root, err := snap.Resolve(in.Under)
		if err != nil {
			return nil, fmt.Errorf("--under: %w", err)
		}
		filter.UnderRef = root.Ref
	}
	items, found := view.Events(snap, filter)
	if !found {
		return nil, newError(KindNotFound, "pass the id of an event from a previous page", "--before: no event %q", in.Before)
	}
	s.fillCommits(items)
	return items, nil
}

func (s *Service) fillCommits(items []view.EventItem) {
	archived := s.Repo.Rel(s.Repo.ArchiveEventsDir()) + "/"
	live := s.Repo.Rel(s.Repo.EventsDir()) + "/"
	origin := make([]string, len(items))
	paths := make([]string, 0, 2*len(items))
	for i, it := range items {
		origin[i] = it.Path
		if rest, ok := strings.CutPrefix(it.Path, archived); ok {
			origin[i] = live + rest
			paths = append(paths, origin[i])
		}
		paths = append(paths, it.Path)
	}
	found := s.git().CommitsOf(s.Repo.Root, paths)
	for i := range items {
		items[i].Commit = cmp.Or(found[origin[i]], found[items[i].Path])
	}
}

func (s *Service) Context(ref string, budget int, archived bool) (*bundle.Bundle, error) {
	snap, err := s.load()
	if err != nil {
		return nil, err
	}
	nf, err := snap.Resolve(ref)
	if err != nil {
		return nil, fmt.Errorf("context: %w", err)
	}
	if budget < 1 {
		cfg, err := s.Repo.Config()
		if err != nil {
			return nil, fmt.Errorf("context: %w", err)
		}
		budget = cfg.ContextBudget
	}
	return bundle.Build(snap, nf, bundle.Options{Budget: budget, Head: s.git().Head(), BlobSize: s.blobSize, Archived: archived}), nil
}

func (s *Service) blobSize(attachment string) (int64, bool) {
	name := store.BlobName(attachment)
	if name == "" {
		return 0, false
	}
	info, err := os.Stat(s.Repo.BlobPath(name))
	if err != nil {
		return 0, false
	}
	return info.Size(), true
}

func (s *Service) Check(stale, archived bool) (check.Report, error) {
	rep, err := check.RunWith(s.Repo, check.Options{Stale: stale, Archived: archived, Log: s.git().CommitsSince})
	if err != nil {
		return check.Report{}, fmt.Errorf("check: %w", err)
	}
	return rep, nil
}

type RevisionsDoc struct {
	Ref       string                `json:"ref"`
	Revisions []view.RevisionDetail `json:"revisions"`
	Approvals []view.ApprovalItem   `json:"approvals"`
}

func (s *Service) Revisions(ref string) (RevisionsDoc, error) {
	doc, err := s.Show(ref)
	if err != nil {
		return RevisionsDoc{}, err
	}
	snap, err := s.load()
	if err != nil {
		return RevisionsDoc{}, err
	}
	return RevisionsDoc{Ref: doc.Ref, Revisions: view.Revisions(snap.State(doc.Ref)), Approvals: doc.Approvals}, nil
}

func (s *Service) EvidenceOutput(ref string) ([]byte, error) {
	snap, err := s.load()
	if err != nil {
		return nil, err
	}
	nf, err := snap.Resolve(ref)
	if err != nil {
		return nil, fmt.Errorf("output: %w", err)
	}
	if nf.Node.Kind != parse.KindEvidence {
		return nil, newError(KindNotFound, "ask for the output of an evidence node", "%s is not an evidence node", nf.Ref)
	}
	for _, a := range store.EvidenceOfNode(nf).Attachments {
		if name := store.BlobName(a); name != "" {
			if data, err := os.ReadFile(s.Repo.BlobPath(name)); err == nil {
				return data, nil
			}
		}
	}
	if body := strings.TrimSpace(nf.Node.Body); body != "" {
		return []byte(nf.Node.Body), nil
	}
	return nil, newError(KindNotFound, "attach output with `tektite evidence --run`", "%s has no stored output", nf.Ref)
}
