package main

import (
	"net/http"
	"reflect"
	"testing"
)

func TestCLI_ServeUIReads(t *testing.T) {
	t.Run("Events across nodes", func(t *testing.T) {
		s := eventsSandbox(t)
		live := s.serve(s.root, "--addr", "127.0.0.1:0", "--actor", "human:ana")
		defer live.stop()
		code, doc := live.get(t, "/api/v1/events")
		m, _ := doc.(map[string]any)
		var want []map[string]any
		decode(t, s.tektite("events", "--json").stdout, &want)
		got, _ := m["events"].([]any)
		if code != http.StatusOK || len(got) != 4 || len(want) != 4 {
			t.Fatalf("events = %d %v", code, doc)
		}
		for i, g := range got {
			if !reflect.DeepEqual(g, any(want[i])) {
				t.Errorf("event %d = %v, want %v", i, g, want[i])
			}
		}
		first, _ := got[0].(map[string]any)
		for _, k := range []string{"id", "actor", "type", "at", "ref"} {
			if first[k] == nil || first[k] == "" {
				t.Errorf("event has no %s: %v", k, first)
			}
		}
		if _, ok := first["commit"]; !ok && len(want) > 0 && want[0]["commit"] != nil {
			t.Errorf("event has no commit: %v", first)
		}
	})

	t.Run("Filtering and paging events", func(t *testing.T) {
		s := eventsSandbox(t)
		live := s.serve(s.root, "--addr", "127.0.0.1:0", "--actor", "human:ana")
		defer live.stop()
		ids := func(path string) ([]string, string) {
			t.Helper()
			code, doc := live.get(t, path)
			m, _ := doc.(map[string]any)
			if code != http.StatusOK {
				t.Fatalf("%s = %d %v", path, code, doc)
			}
			var out []string
			for _, e := range m["events"].([]any) {
				out = append(out, e.(map[string]any)["id"].(string))
			}
			cursor, _ := m["cursor"].(string)
			return out, cursor
		}
		if got, _ := ids("/api/v1/events?actor=agent:a"); !reflect.DeepEqual(got, []string{ev4, ev1}) {
			t.Errorf("actor = %v", got)
		}
		if got, _ := ids("/api/v1/events?type=note"); !reflect.DeepEqual(got, []string{ev4, ev2}) {
			t.Errorf("type = %v", got)
		}
		if got, _ := ids("/api/v1/events?kind=plan"); !reflect.DeepEqual(got, []string{ev2}) {
			t.Errorf("kind = %v", got)
		}
		if got, _ := ids("/api/v1/events?ancestor=plan-p-3f2"); !reflect.DeepEqual(got, []string{ev4, ev2, ev1}) {
			t.Errorf("ancestor = %v", got)
		}
		first, cursor := ids("/api/v1/events?limit=3")
		if !reflect.DeepEqual(first, []string{ev4, ev3, ev2}) || cursor != ev2 {
			t.Errorf("first page = %v %q", first, cursor)
		}
		last, cursor := ids("/api/v1/events?limit=3&cursor=" + cursor)
		if !reflect.DeepEqual(last, []string{ev1}) || cursor != "" {
			t.Errorf("last page = %v %q", last, cursor)
		}
		if code, doc := live.get(t, "/api/v1/events?cursor=nope"); code != http.StatusNotFound || doc.(map[string]any)["kind"] != "not_found" {
			t.Errorf("bad cursor = %d %v", code, doc)
		}
	})

	t.Run("Revisions and approvals", func(t *testing.T) {
		s := planSandbox(t)
		s.revise("First body.")
		s.revise("Second body.")
		s.env = map[string]string{"TKT_ACTOR": "human:ana"}
		if got := s.tektite("approve", "retry-plan-9de"); got.code != 0 {
			t.Fatalf("approve = %+v", got)
		}
		live := s.serve(s.root, "--addr", "127.0.0.1:0", "--actor", "human:ana")
		defer live.stop()
		code, doc := live.get(t, "/api/v1/nodes/retry-plan-9de/revisions")
		m, _ := doc.(map[string]any)
		var want []any
		decode(t, s.tektite("revisions", "retry-plan-9de", "--json").stdout, &want)
		approvals, _ := m["approvals"].([]any)
		if code != http.StatusOK || !reflect.DeepEqual(m["revisions"], any(want)) || len(want) == 0 || len(approvals) != 1 {
			t.Fatalf("revisions = %d %v", code, doc)
		}
		a, _ := approvals[0].(map[string]any)
		if a["actor"] != "human:ana" || a["at"] == "" || a["revision"] != float64(2) {
			t.Errorf("approval = %v", a)
		}
	})

	t.Run("A revision diff", func(t *testing.T) {
		s := planSandbox(t)
		s.revise("First body.")
		s.revise("Second body.")
		live := s.serve(s.root, "--addr", "127.0.0.1:0", "--actor", "human:ana")
		defer live.stop()
		live.sameAsCLI(t, "/api/v1/nodes/retry-plan-9de/diff?from=1&to=2", s.tektite("diff", "retry-plan-9de", "1", "2", "--json"))
		if code, doc := live.get(t, "/api/v1/nodes/retry-plan-9de/diff?from=1&to=9"); code != http.StatusNotFound || doc.(map[string]any)["kind"] != "not_found" {
			t.Errorf("missing revision = %d %v", code, doc)
		}
	})

	t.Run("Evidence output", func(t *testing.T) {
		s := readsSandbox(t)
		s.write(".tektite/blobs/out1.txt", "full output\n")
		s.node("log-6ff", "01HZ3K8Q5W2X9N4T7V6B1C0DFF", "evidence", "auth-retry-3fa", "attachments: [blobs/out1.txt]\nprovenance:\n  actor: human:ana\n", "")
		s.node("bare-8aa", "01HZ3K8Q5W2X9N4T7V6B1C0DEE", "evidence", "auth-retry-3fa", "provenance:\n  actor: human:ana\n", "")
		live := s.serve(s.root, "--addr", "127.0.0.1:0", "--actor", "human:ana")
		defer live.stop()
		res, err := http.Get(live.base + "/api/v1/nodes/log-6ff/output")
		if err != nil {
			t.Fatal(err)
		}
		defer func() { _ = res.Body.Close() }()
		buf := make([]byte, 64)
		n, _ := res.Body.Read(buf)
		if res.StatusCode != http.StatusOK || string(buf[:n]) != "full output\n" {
			t.Errorf("output = %d %q", res.StatusCode, buf[:n])
		}
		for _, ref := range []string{"bare-8aa", "auth-retry-3fa", "nope-zzz"} {
			if code, doc := live.get(t, "/api/v1/nodes/"+ref+"/output"); code != http.StatusNotFound || doc.(map[string]any)["kind"] != "not_found" {
				t.Errorf("%s output = %d %v", ref, code, doc)
			}
		}
	})

	t.Run("Waiting items", func(t *testing.T) {
		s := policySandbox(t, "x")
		s.event("auth-retry-3fa", e1, "set-status", "2026-11-27T10:00:00Z", "status: review\n")
		live := s.serve(s.root, "--addr", "127.0.0.1:0", "--actor", "human:ana")
		defer live.stop()
		live.sameAsCLI(t, "/api/v1/nodes?needs=review", s.tektite("ls", "--json", "--needs", "review"))
		_, doc := live.get(t, "/api/v1/nodes?needs=review")
		list, _ := doc.([]any)
		if len(list) != 1 || list[0].(map[string]any)["waiting_since"] != "2026-11-27T10:00:00Z" {
			t.Errorf("list = %v", doc)
		}
	})

	t.Run("Lease details", func(t *testing.T) {
		s := claimSandbox(t)
		s.actorEvent("auth-retry-3fa", e1, "claim", "agent:a", "2026-11-27T11:50:00Z", "ttl: 30m\n")
		live := s.serve(s.root, "--addr", "127.0.0.1:0", "--actor", "human:ana")
		defer live.stop()
		live.sameAsCLI(t, "/api/v1/nodes/auth-retry-3fa", s.tektite("show", "auth-retry-3fa", "--json"))
		_, doc := live.get(t, "/api/v1/nodes/auth-retry-3fa")
		claim, _ := doc.(map[string]any)["claim"].(map[string]any)
		if claim["holder"] != "agent:a" || claim["expires_at"] != "2026-11-27T12:20:00Z" || claim["live"] != true || claim["started_at"] == nil || claim["ttl_seconds"] == nil {
			t.Errorf("claim = %v", claim)
		}
	})

	t.Run("Links with their inverses", func(t *testing.T) {
		s := linkSandbox(t)
		s.event("ticket-a-3f1", "01HZ3M0A1B2C3D4E5F6G7H8J91", "link", "2026-11-27T09:00:00Z", "rel: blocks\ntarget: ticket-b-3f3\n")
		live := s.serve(s.root, "--addr", "127.0.0.1:0", "--actor", "human:ana")
		defer live.stop()
		live.sameAsCLI(t, "/api/v1/nodes/ticket-b-3f3", s.tektite("show", "ticket-b-3f3", "--json"))
		_, doc := live.get(t, "/api/v1/nodes/ticket-b-3f3")
		back, _ := doc.(map[string]any)["backlinks"].([]any)
		if len(back) != 1 || back[0].(map[string]any)["rel"] != "blocked-by" || back[0].(map[string]any)["ref"] != "ticket-a-3f1" {
			t.Errorf("backlinks = %v", back)
		}
	})
}
