package main

import (
	"fmt"
	"slices"
	"testing"
)

type eventDoc struct {
	ID     string `json:"id"`
	Type   string `json:"type"`
	Actor  string `json:"actor"`
	At     string `json:"at"`
	Ref    string `json:"ref"`
	Kind   string `json:"kind"`
	Commit string `json:"commit"`
}

const (
	ev1 = "01HZ3M0A1B2C3D4E5F6G7H8J01"
	ev2 = "01HZ3M0A1B2C3D4E5F6G7H8J02"
	ev3 = "01HZ3M0A1B2C3D4E5F6G7H8J03"
	ev4 = "01HZ3M0A1B2C3D4E5F6G7H8J04"
)

func eventsSandbox(t *testing.T) *sandbox {
	s := newSandbox(t)
	s.node("plan-p-3f2", "01HZ3K8Q5W2X9N4T7V6B1C0D02", "plan", "", "", "x")
	s.node("ticket-a-3f1", "01HZ3K8Q5W2X9N4T7V6B1C0D01", "ticket", "plan-p-3f2", "", "x")
	s.node("ticket-b-3f3", "01HZ3K8Q5W2X9N4T7V6B1C0D03", "ticket", "", "", "x")
	s.actorEvent("ticket-a-3f1", ev1, "claim", "agent:a", "2026-11-27T09:00:00Z", "ttl: 30m\n")
	s.actorEvent("plan-p-3f2", ev2, "note", "human:ana", "2026-11-27T10:00:00Z", "")
	s.actorEvent("ticket-b-3f3", ev3, "set-status", "agent:b", "2026-11-27T11:00:00Z", "status: active\n")
	s.actorEvent("ticket-a-3f1", ev4, "note", "agent:a", "2026-11-27T12:00:00Z", "")
	return s
}

func (s *sandbox) listEvents(args ...string) []eventDoc {
	s.t.Helper()
	res := s.tektite(append([]string{"events", "--json"}, args...)...)
	if res.code != 0 {
		s.t.Fatalf("events %v = %+v", args, res)
	}
	var items []eventDoc
	decode(s.t, res.stdout, &items)
	return items
}

func eventIDs(items []eventDoc) []string {
	out := []string{}
	for _, it := range items {
		out = append(out, it.ID)
	}
	return out
}

func TestCLI_Events(t *testing.T) {
	t.Run("Listing events", func(t *testing.T) {
		items := eventsSandbox(t).listEvents()
		if got := eventIDs(items); !slices.Equal(got, []string{ev4, ev3, ev2, ev1}) {
			t.Fatalf("ids = %v", got)
		}
		first := items[0]
		if first.Actor != "agent:a" || first.Type != "note" || first.At != "2026-11-27T12:00:00Z" || first.Ref != "ticket-a-3f1" || first.Kind != "ticket" {
			t.Errorf("first = %+v", first)
		}
	})

	t.Run("The commit of an event", func(t *testing.T) {
		s := eventsSandbox(t)
		s.commitOf = map[string]string{".tektite/events/ticket-a-3f1/" + ev1 + ".md": "a1b2c3d"}
		commits := map[string]string{}
		for _, it := range s.listEvents() {
			commits[it.ID] = it.Commit
		}
		if commits[ev1] != "a1b2c3d" || commits[ev2] != "" || commits[ev4] != "" {
			t.Errorf("commits = %v", commits)
		}
	})

	t.Run("Filtering events", func(t *testing.T) {
		s := eventsSandbox(t)
		for _, c := range []struct {
			args []string
			want []string
		}{
			{[]string{"--actor", "agent:a"}, []string{ev4, ev1}},
			{[]string{"--kind", "plan"}, []string{ev2}},
			{[]string{"--type", "note"}, []string{ev4, ev2}},
			{[]string{"--under", "plan-p-3f2"}, []string{ev4, ev2, ev1}},
		} {
			if got := eventIDs(s.listEvents(c.args...)); !slices.Equal(got, c.want) {
				t.Errorf("%v = %v, want %v", c.args, got, c.want)
			}
		}
	})

	t.Run("Paging events", func(t *testing.T) {
		s := eventsSandbox(t)
		page := s.listEvents("--limit", "2")
		if got := eventIDs(page); !slices.Equal(got, []string{ev4, ev3}) {
			t.Fatalf("first page = %v", got)
		}
		next := s.listEvents("--limit", "2", "--before", page[len(page)-1].ID)
		if got := eventIDs(next); !slices.Equal(got, []string{ev2, ev1}) {
			t.Errorf("second page = %v", got)
		}
		if got := s.tektite("events", "--before", "NOPE"); got.code != exitNotFound {
			t.Errorf("unknown cursor = %+v", got)
		}
	})

	t.Run("A cursor survives a change of filters", func(t *testing.T) {
		s := eventsSandbox(t)
		page := s.listEvents("--limit", "1")
		if got := eventIDs(s.listEvents("--actor", "agent:a", "--before", page[0].ID)); !slices.Equal(got, []string{ev1}) {
			t.Errorf("ids = %v", got)
		}
	})

	t.Run("The default page is 50 events and a negative limit is refused", func(t *testing.T) {
		s := eventsSandbox(t)
		for i := range 60 {
			s.actorEvent("ticket-b-3f3", fmt.Sprintf("01HZ3M0A1B2C3D4E5F6G7H%04d", i), "note", "agent:b", "2026-11-26T09:00:00Z", "")
		}
		if got := len(s.listEvents()); got != 50 {
			t.Errorf("default page = %d", got)
		}
		if got := s.tektite("events", "--limit", "-1"); got.code != exitUsage {
			t.Errorf("negative limit = %+v", got)
		}
	})

	t.Run("An event that does not parse is not listed", func(t *testing.T) {
		s := eventsSandbox(t)
		s.write(".tektite/events/ticket-b-3f3/01HZ3M0A1B2C3D4E5F6G7H8J99.md", "not an event")
		if got := len(s.listEvents()); got != 4 {
			t.Errorf("events = %d", got)
		}
	})

	t.Run("An archived event shows the commit that created it", func(t *testing.T) {
		s := eventsSandbox(t)
		s.closed("done-z-9a1", nid(), "done", "2026-11-20T10:00:00Z")
		if got := s.tektite("archive", "done-z-9a1"); got.code != 0 {
			t.Fatalf("archive = %+v", got)
		}
		var id, path string
		for _, it := range s.listEvents("--all") {
			if it.Ref == "done-z-9a1" {
				id, path = it.ID, ".tektite/events/done-z-9a1/"+it.ID+".md"
			}
		}
		s.commitOf = map[string]string{path: "c0ffee1", ".tektite/archive/events/done-z-9a1/" + id + ".md": "d00d123"}
		for _, it := range s.listEvents("--all") {
			if it.ID == id && it.Commit != "c0ffee1" {
				t.Errorf("commit = %q", it.Commit)
			}
		}
	})

	t.Run("Archived nodes are included on request", func(t *testing.T) {
		s := eventsSandbox(t)
		s.closed("done-z-9a1", nid(), "done", "2026-11-20T10:00:00Z")
		if got := s.tektite("archive", "done-z-9a1"); got.code != 0 {
			t.Fatalf("archive = %+v", got)
		}
		count := func(args ...string) int {
			n := 0
			for _, it := range s.listEvents(args...) {
				if it.Ref == "done-z-9a1" {
					n++
				}
			}
			return n
		}
		if without, with := count(), count("--all"); without != 0 || with != 1 {
			t.Errorf("without = %d, with = %d", without, with)
		}
	})
}
