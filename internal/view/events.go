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

func Events(snap *store.Snapshot, f EventFilter) ([]EventItem, bool) {
	scope := map[string]bool{}
	if f.UnderRef != "" {
		scope[f.UnderRef] = true
		for _, v := range snap.Tree.Descendants(f.UnderRef) {
			scope[v.Ref] = true
		}
	}
	rows := []EventItem{}
	times := map[string]time.Time{}
	for _, nf := range snap.Nodes {
		if f.UnderRef != "" && !scope[nf.Ref] || f.Kind != "" && nf.Node.Kind != f.Kind {
			continue
		}
		for _, ef := range snap.Events[nf.Ref] {
			e := ef.Event
			if e == nil || f.Actor != "" && e.Actor != f.Actor || f.Type != "" && e.Type != f.Type {
				continue
			}
			rows = append(rows, EventItem{ID: e.ID, Type: e.Type, Actor: e.Actor, At: parse.FormatTime(e.At), Ref: nf.Ref, Kind: nf.Node.Kind, Path: ef.Path})
			times[e.ID] = e.At
		}
	}
	slices.SortFunc(rows, func(a, b EventItem) int {
		return cmp.Or(times[b.ID].Compare(times[a.ID]), cmp.Compare(b.ID, a.ID))
	})
	if f.Before != "" {
		i := slices.IndexFunc(rows, func(r EventItem) bool { return r.ID == f.Before })
		if i < 0 {
			return nil, false
		}
		rows = rows[i+1:]
	}
	if f.Limit > 0 && len(rows) > f.Limit {
		rows = rows[:f.Limit]
	}
	return rows, true
}
