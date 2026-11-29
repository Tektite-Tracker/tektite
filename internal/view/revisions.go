package view

import (
	"github.com/tektite-tracker/tektite/internal/event"
	"github.com/tektite-tracker/tektite/parse"
)

type RevisionDetail struct {
	Number   int    `json:"number"`
	Event    string `json:"event"`
	Actor    string `json:"actor"`
	At       string `json:"at"`
	Bytes    int    `json:"bytes"`
	Current  bool   `json:"current"`
	Diverged bool   `json:"diverged"`
}

func Revisions(st event.State) []RevisionDetail {
	current := ""
	if r, ok := st.RevisionNumbered(st.Revision); ok {
		current = r.Event
	}
	items := []RevisionDetail{}
	for _, r := range st.Revisions {
		items = append(items, RevisionDetail{
			Number: r.Number, Event: r.Event, Actor: r.Actor, At: parse.FormatTime(r.At),
			Bytes: len(r.Body), Current: r.Event == current, Diverged: st.Diverged(r.Number),
		})
	}
	return items
}
