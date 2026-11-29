package main

import (
	"encoding/json"
	"io"
	"net/http"
	"net/url"
	"reflect"
	"testing"
)

func (l liveServer) get(t *testing.T, path string) (int, any) {
	t.Helper()
	res, err := http.Get(l.base + path)
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = res.Body.Close() }()
	data, err := io.ReadAll(res.Body)
	if err != nil {
		t.Fatal(err)
	}
	var doc any
	if err := json.Unmarshal(data, &doc); err != nil {
		t.Fatalf("%s = %d %s", path, res.StatusCode, data)
	}
	return res.StatusCode, doc
}

func (l liveServer) sameAsCLI(t *testing.T, path string, cli result) {
	t.Helper()
	var want any
	if err := json.Unmarshal([]byte(cli.stdout), &want); err != nil {
		t.Fatalf("cli output = %q", cli.stdout)
	}
	code, got := l.get(t, path)
	if code != http.StatusOK || !reflect.DeepEqual(got, want) {
		t.Errorf("%s = %d\n got: %v\nwant: %v", path, code, got, want)
	}
}

func readsSandbox(t *testing.T) *sandbox {
	s := policySandbox(t, "- [ ] retry banner missing <!-- g:01HZ3KB2 -->\n", gateApproval, gateEvidence, gateGaps)
	s.env = map[string]string{"TKT_ACTOR": "human:ana"}
	s.node("beta-9bb", idB, "ticket", "auth-plan-1ab", "labels: [web]\npriority: high\nblocked-by: [auth-retry-3fa]\n", "b")
	s.node("gamma-7cc", idC, "ticket", "auth-plan-1ab", "labels: [web, api]\npriority: low\n", "c")
	s.node("old-4dd", e1, "ticket", "", "", "old")
	s.event("old-4dd", "01HZ3M0A1B2C3D4E5F6G7H8J77", "set-status", "2026-11-20T10:00:00Z", "status: done\n")
	s.event("gamma-7cc", "01HZ3M0A1B2C3D4E5F6G7H8J78", "set-status", "2026-11-27T09:00:00Z", "status: review\n")
	s.evidence("0")
	if got := s.tektite("archive", "old-4dd"); got.code != 0 {
		t.Fatalf("archive = %+v", got)
	}
	return s
}

func TestCLI_ServeReads(t *testing.T) {
	t.Run("Listing nodes", func(t *testing.T) {
		s := readsSandbox(t)
		live := s.serve(s.root, "--addr", "127.0.0.1:0", "--actor", "human:ana")
		defer live.stop()
		for _, c := range []struct {
			query string
			args  []string
		}{
			{"", nil},
			{"kind=ticket", []string{"--kind", "ticket"}},
			{"status=review", []string{"--status", "review"}},
			{"label=web&label=api", []string{"--label", "web", "--label", "api"}},
			{"priority=high", []string{"--priority", "high"}},
			{"under=auth-plan-1ab", []string{"--under", "auth-plan-1ab"}},
			{"needs=review", []string{"--needs", "review"}},
			{"needs=approval", []string{"--needs", "approval"}},
			{"blocked=true", []string{"--blocked"}},
			{"archived=true", []string{"--archived"}},
			{"superseded=true", []string{"--all"}},
		} {
			path := "/api/v1/nodes"
			if c.query != "" {
				path += "?" + c.query
			}
			live.sameAsCLI(t, path, s.tektite(append([]string{"ls", "--json"}, c.args...)...))
		}
		if code, doc := live.get(t, "/api/v1/nodes?priority=urgent"); code != http.StatusBadRequest || doc.(map[string]any)["kind"] != "usage" {
			t.Errorf("bad priority = %d %v", code, doc)
		}
	})

	t.Run("Showing a node", func(t *testing.T) {
		s := readsSandbox(t)
		live := s.serve(s.root, "--addr", "127.0.0.1:0", "--actor", "human:ana")
		defer live.stop()
		live.sameAsCLI(t, "/api/v1/nodes/auth-retry-3fa", s.tektite("show", "auth-retry-3fa", "--json"))
		live.sameAsCLI(t, "/api/v1/nodes/auth-plan-1ab", s.tektite("show", "auth-plan-1ab", "--json"))
		live.sameAsCLI(t, "/api/v1/nodes/"+url.PathEscape("7cc"), s.tektite("show", "7cc", "--json"))
	})

	t.Run("An unknown or ambiguous reference", func(t *testing.T) {
		s := readsSandbox(t)
		s.node("twin-a-5ee", "01HZ3K8Q5W2X9N4T7V6B1C0DAA", "ticket", "", "", "x")
		s.node("twin-b-5ee", "01HZ3K8Q5W2X9N4T7V6B1C0DAB", "ticket", "", "", "y")
		live := s.serve(s.root, "--addr", "127.0.0.1:0", "--actor", "human:ana")
		defer live.stop()
		for _, c := range []struct {
			path   string
			status int
			kind   string
		}{
			{"/api/v1/nodes/nope-zzz", http.StatusNotFound, "not_found"},
			{"/api/v1/nodes/5ee", http.StatusBadRequest, "usage"},
			{"/api/v1/nodes/nope-zzz/context", http.StatusNotFound, "not_found"},
			{"/api/v1/nodes/nope-zzz/policy", http.StatusNotFound, "not_found"},
		} {
			code, doc := live.get(t, c.path)
			m, _ := doc.(map[string]any)
			if code != c.status || m["kind"] != c.kind || m["message"] == "" || m["hint"] == nil {
				t.Errorf("%s = %d %v", c.path, code, doc)
			}
		}
	})

	t.Run("Context, next and check", func(t *testing.T) {
		s := readsSandbox(t)
		live := s.serve(s.root, "--addr", "127.0.0.1:0", "--actor", "human:ana")
		defer live.stop()
		live.sameAsCLI(t, "/api/v1/nodes/auth-retry-3fa/context", s.tektite("context", "auth-retry-3fa", "--json"))
		live.sameAsCLI(t, "/api/v1/nodes/auth-retry-3fa/context?budget=500&archived=true", s.tektite("context", "auth-retry-3fa", "--json", "--budget", "500", "--archived"))
		live.sameAsCLI(t, "/api/v1/next", s.tektite("next", "--json"))
		live.sameAsCLI(t, "/api/v1/next?limit=2", s.tektite("next", "--json", "--limit", "2"))
		live.sameAsCLI(t, "/api/v1/next?kind=any", s.tektite("next", "--json", "--kind", ""))
		live.sameAsCLI(t, "/api/v1/check", s.tektite("check", "--json"))
		live.sameAsCLI(t, "/api/v1/check?archived=true", s.tektite("check", "--json", "--archived"))
		if code, doc := live.get(t, "/api/v1/next?kind=plan&limit=1"); code != http.StatusOK && doc.(map[string]any)["kind"] != "not_found" {
			t.Errorf("next plan = %d %v", code, doc)
		}
		empty := newSandbox(t)
		empty.env = map[string]string{"TKT_ACTOR": "human:ana"}
		quiet := empty.serve(empty.root, "--addr", "127.0.0.1:0", "--actor", "human:ana")
		defer quiet.stop()
		if code, doc := quiet.get(t, "/api/v1/next"); code != http.StatusNotFound || doc.(map[string]any)["message"] != "nothing is available" {
			t.Errorf("nothing available = %d %v", code, doc)
		}
	})

	t.Run("Policy", func(t *testing.T) {
		s := readsSandbox(t)
		live := s.serve(s.root, "--addr", "127.0.0.1:0", "--actor", "human:ana")
		defer live.stop()
		var want struct {
			Gates []any `json:"gates"`
		}
		if err := json.Unmarshal([]byte(s.tektite("policy", "explain", "auth-retry-3fa", "--json").stdout), &want); err != nil {
			t.Fatal(err)
		}
		code, doc := live.get(t, "/api/v1/nodes/auth-retry-3fa/policy")
		m, _ := doc.(map[string]any)
		if code != http.StatusOK || m["ref"] != "auth-retry-3fa" || !reflect.DeepEqual(m["gates"], want.Gates) || len(want.Gates) != 3 {
			t.Errorf("explain = %d %v", code, doc)
		}
		code, doc = live.get(t, "/api/v1/policy")
		m, _ = doc.(map[string]any)
		gates, _ := m["gates"].([]any)
		if code != http.StatusOK || len(gates) != 3 {
			t.Fatalf("policy = %d %v", code, doc)
		}
		first, _ := gates[0].(map[string]any)
		if first["rule"] != "plan-approval" || first["blocks"] != "claim" || first["name"] == "" {
			t.Errorf("first gate = %v", first)
		}
		second, _ := gates[1].(map[string]any)
		if second["rule"] != "passing-evidence" || second["blocks"] != "done" || !reflect.DeepEqual(second["kinds"], []any{"ticket"}) {
			t.Errorf("second gate = %v", second)
		}
		plain := newSandbox(t)
		none := plain.serve(plain.root, "--addr", "127.0.0.1:0", "--actor", "human:ana")
		defer none.stop()
		if code, doc := none.get(t, "/api/v1/policy"); code != http.StatusOK || len(doc.(map[string]any)["gates"].([]any)) != 0 {
			t.Errorf("no policy = %d %v", code, doc)
		}
	})
}
