package service

import (
	"fmt"
	"os"
	"strings"

	"github.com/tektite-tracker/tektite/internal/bundle"
	"github.com/tektite-tracker/tektite/internal/check"
	"github.com/tektite-tracker/tektite/internal/event"
	"github.com/tektite-tracker/tektite/internal/node"
	"github.com/tektite-tracker/tektite/internal/store"
	"github.com/tektite-tracker/tektite/internal/view"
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
