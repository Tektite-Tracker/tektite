package view

import (
	"cmp"
	"slices"
	"time"

	"github.com/tektite-tracker/tektite/internal/store"
	"github.com/tektite-tracker/tektite/parse"
)

type EventItem struct {
	ID     string `json:"id"`
	Type   string `json:"type"`
	Actor  string `json:"actor"`
	At     string `json:"at"`
	Ref    string `json:"ref"`
	Kind   string `json:"kind"`
	Path   string `json:"path"`
	Commit string `json:"commit,omitempty"`
}

type EventFilter struct {
	Actor    string
	Kind     string
	Type     string
	UnderRef string
	Before   string
	Limit    int
}

func (f EventFilter) match(it EventItem, scope map[string]bool) bool {
	return (f.Actor == "" || it.Actor == f.Actor) &&
		(f.Kind == "" || it.Kind == f.Kind) &&
		(f.Type == "" || it.Type == f.Type) &&
		(f.UnderRef == "" || scope[it.Ref])
}

func Events(snap *store.Snapshot, f EventFilter) ([]EventItem, bool) {
	scope := map[string]bool{}
	if f.UnderRef != "" {
		scope[f.UnderRef] = true
		for _, v := range snap.Tree.Descendants(f.UnderRef) {
			scope[v.Ref] = true
		}
	}
	all := []EventItem{}
	times := map[string]time.Time{}
	for _, nf := range snap.Nodes {
		for _, ef := range snap.Events[nf.Ref] {
			e := ef.Event
			if e == nil || !e.Valid {
				continue
			}
			all = append(all, EventItem{ID: e.ID, Type: e.Type, Actor: e.Actor, At: parse.FormatTime(e.At), Ref: nf.Ref, Kind: nf.Node.Kind, Path: ef.Path})
			times[e.ID] = e.At
		}
	}
	slices.SortFunc(all, func(a, b EventItem) int {
		return cmp.Or(times[b.ID].Compare(times[a.ID]), cmp.Compare(b.ID, a.ID))
	})
	if f.Before != "" {
		i := slices.IndexFunc(all, func(it EventItem) bool { return it.ID == f.Before })
		if i < 0 {
			return nil, false
		}
		all = all[i+1:]
	}
	out := []EventItem{}
	for _, it := range all {
		if f.Limit > 0 && len(out) == f.Limit {
			break
		}
		if f.match(it, scope) {
			out = append(out, it)
		}
	}
	return out, true
}
