package server_test

import (
	"crypto/rand"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/tektite-tracker/tektite/internal/server"
	"github.com/tektite-tracker/tektite/internal/service"
	"github.com/tektite-tracker/tektite/internal/store"
)

const (
	planID   = "01HZ3K8Q5W2X9N4T7V6B1C0D02"
	ticketID = "01HZ3K8Q5W2X9N4T7V6B1C0D01"
)

type fixture struct {
	t    *testing.T
	root string
	ts   *httptest.Server
}

func newFixture(t *testing.T, actor, cors string, tweak ...func(*server.Options)) *fixture {
	return newFixtureGit(t, actor, cors, nil, tweak...)
}

type countingGit struct {
	service.NoGit
	mu    sync.Mutex
	calls int
}

func (g *countingGit) CommitsSince(string, []string) ([]string, error) {
	g.mu.Lock()
	defer g.mu.Unlock()
	g.calls++
	return []string{"a1b2c3d"}, nil
}

func (g *countingGit) count() int {
	g.mu.Lock()
	defer g.mu.Unlock()
	return g.calls
}

func newFixtureGit(t *testing.T, actor, cors string, git service.Git, tweak ...func(*server.Options)) *fixture {
	t.Helper()
	root := t.TempDir()
	nodes := filepath.Join(root, ".tektite", "nodes")
	if err := os.MkdirAll(nodes, 0o755); err != nil {
		t.Fatal(err)
	}
	for name, src := range map[string]string{
		"plan-p-3f2.md":   "---\nid: " + planID + "\nkind: plan\ntitle: A plan\n---\nBody\n",
		"ticket-a-3f1.md": "---\nid: " + ticketID + "\nkind: ticket\ntitle: A ticket\nparent: plan-p-3f2\n---\nBody\n",
		"shot-5de.md":     "---\nid: 01HZ3K8Q5W2X9N4T7V6B1C0D05\nkind: evidence\ntitle: A shot\nparent: ticket-a-3f1\nevidences: [ticket-a-3f1]\nclaim: shot\nprovenance:\n  actor: human:ana\n  commit: 3f2a9c1\n---\nproof\n",
	} {
		if err := os.WriteFile(filepath.Join(nodes, name), []byte(src), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	repo, err := store.Open(root)
	if err != nil {
		t.Fatal(err)
	}
	svc := &service.Service{Repo: repo, Now: time.Now, Rand: rand.Reader, Getenv: func(string) string { return "" }, Git: git}
	opts := server.Options{Service: svc, Actor: actor, CORSOrigin: cors, Version: "1.2.3", Head: func() string { return "abc1234" }}
	for _, fn := range tweak {
		fn(&opts)
	}
	h := server.New(opts)
	ts := httptest.NewServer(h)
	t.Cleanup(ts.Close)
	return &fixture{t: t, root: root, ts: ts}
}

func (f *fixture) do(method, path, body string, headers map[string]string) (*http.Response, []byte) {
	f.t.Helper()
	req, err := http.NewRequest(method, f.ts.URL+path, strings.NewReader(body))
	if err != nil {
		f.t.Fatal(err)
	}
	if body != "" {
		req.Header.Set("Content-Type", "application/json")
	}
	for k, v := range headers {
		if k == "Host" {
			req.Host = v
			continue
		}
		req.Header.Set(k, v)
	}
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		f.t.Fatal(err)
	}
	defer func() { _ = res.Body.Close() }()
	data, err := io.ReadAll(res.Body)
	if err != nil {
		f.t.Fatal(err)
	}
	return res, data
}

func (f *fixture) events(ref string) []string {
	f.t.Helper()
	entries, err := os.ReadDir(filepath.Join(f.root, ".tektite", "events", ref))
	if err != nil {
		return nil
	}
	out := []string{}
	for _, e := range entries {
		data, err := os.ReadFile(filepath.Join(f.root, ".tektite", "events", ref, e.Name()))
		if err != nil {
			f.t.Fatal(err)
		}
		out = append(out, string(data))
	}
	return out
}

func TestServer(t *testing.T) {
	t.Run("Cross-origin requests are refused by default", func(t *testing.T) {
		f := newFixture(t, "human:ana", "")
		res, _ := f.do(http.MethodGet, "/api/v1/status", "", map[string]string{"Origin": "http://evil.example"})
		if got := res.Header.Get("Access-Control-Allow-Origin"); got != "" {
			t.Errorf("allow-origin = %q", got)
		}
	})

	t.Run("Allowing one origin", func(t *testing.T) {
		f := newFixture(t, "human:ana", "http://localhost:5173")
		res, _ := f.do(http.MethodGet, "/api/v1/status", "", map[string]string{"Origin": "http://localhost:5173"})
		if got := res.Header.Get("Access-Control-Allow-Origin"); got != "http://localhost:5173" {
			t.Errorf("allowed origin = %q", got)
		}
		res, _ = f.do(http.MethodGet, "/api/v1/status", "", map[string]string{"Origin": "http://evil.example"})
		if got := res.Header.Get("Access-Control-Allow-Origin"); got != "" {
			t.Errorf("other origin = %q", got)
		}
		res, _ = f.do(http.MethodOptions, "/api/v1/nodes/x/notes", "", map[string]string{"Origin": "http://localhost:5173", "Access-Control-Request-Method": "POST"})
		if res.StatusCode != http.StatusNoContent || res.Header.Get("Access-Control-Allow-Methods") == "" {
			t.Errorf("preflight = %d %v", res.StatusCode, res.Header)
		}
	})

	t.Run("A request for another host is refused", func(t *testing.T) {
		f := newFixture(t, "human:ana", "")
		res, data := f.do(http.MethodPost, "/api/v1/nodes/ticket-a-3f1/notes", `{"text":"x"}`, map[string]string{"Host": "evil.example"})
		var doc map[string]any
		_ = json.Unmarshal(data, &doc)
		if res.StatusCode != http.StatusForbidden || doc["kind"] != "forbidden" {
			t.Errorf("foreign host = %d %s", res.StatusCode, data)
		}
		if evs := f.events("ticket-a-3f1"); len(evs) != 0 {
			t.Errorf("events = %v", evs)
		}
		for _, host := range []string{"localhost:7878", "127.0.0.1:1", "[::1]:1"} {
			if res, _ := f.do(http.MethodGet, "/api/v1/status", "", map[string]string{"Host": host}); res.StatusCode != http.StatusOK {
				t.Errorf("host %s = %d", host, res.StatusCode)
			}
		}
		open := newFixture(t, "human:ana", "", func(o *server.Options) { o.AnyHost = true })
		if res, _ := open.do(http.MethodGet, "/api/v1/status", "", map[string]string{"Host": "tektite.lan:7878"}); res.StatusCode != http.StatusOK {
			t.Errorf("any host = %d", res.StatusCode)
		}
	})

	t.Run("A request from another origin is refused", func(t *testing.T) {
		f := newFixture(t, "human:ana", "http://localhost:5173")
		res, data := f.do(http.MethodPost, "/api/v1/nodes/ticket-a-3f1/notes", `{"text":"x"}`, map[string]string{"Origin": "http://evil.example"})
		var doc map[string]any
		_ = json.Unmarshal(data, &doc)
		if res.StatusCode != http.StatusForbidden || doc["kind"] != "forbidden" || res.Header.Get("Access-Control-Allow-Origin") != "" {
			t.Errorf("foreign origin = %d %s", res.StatusCode, data)
		}
		if evs := f.events("ticket-a-3f1"); len(evs) != 0 {
			t.Errorf("events = %v", evs)
		}
	})

	t.Run("Unknown paths and wrong methods use the error body", func(t *testing.T) {
		f := newFixture(t, "human:ana", "")
		for _, c := range []struct {
			method, path string
			status       int
		}{
			{http.MethodGet, "/api/v1/nope", http.StatusNotFound},
			{http.MethodGet, "/elsewhere", http.StatusNotFound},
			{http.MethodDelete, "/api/v1/status", http.StatusMethodNotAllowed},
		} {
			res, data := f.do(c.method, c.path, "", nil)
			var doc map[string]any
			if err := json.Unmarshal(data, &doc); err != nil || res.StatusCode != c.status || doc["kind"] == nil || doc["message"] == "" || doc["hint"] == nil {
				t.Errorf("%s %s = %d %s", c.method, c.path, res.StatusCode, data)
			}
		}
	})

	t.Run("The status endpoint", func(t *testing.T) {
		f := newFixture(t, "human:ana", "")
		res, data := f.do(http.MethodGet, "/api/v1/status", "", nil)
		var doc map[string]any
		if err := json.Unmarshal(data, &doc); err != nil || res.StatusCode != http.StatusOK {
			t.Fatalf("status = %d %s", res.StatusCode, data)
		}
		if doc["api_version"] != "v1" || doc["version"] != "1.2.3" || doc["repository"] != filepath.Base(f.root) || doc["commit"] != "abc1234" || doc["actor"] != "human:ana" || doc["allow_run"] != false {
			t.Errorf("doc = %v", doc)
		}
	})

	t.Run("The OpenAPI document", func(t *testing.T) {
		f := newFixture(t, "human:ana", "")
		res, data := f.do(http.MethodGet, "/openapi.json", "", nil)
		var doc struct {
			OpenAPI string `json:"openapi"`
			Info    struct {
				Version string `json:"version"`
			} `json:"info"`
			Paths map[string]any `json:"paths"`
		}
		if err := json.Unmarshal(data, &doc); err != nil || res.StatusCode != http.StatusOK {
			t.Fatalf("openapi = %d %s", res.StatusCode, data)
		}
		if !strings.HasPrefix(doc.OpenAPI, "3.1") || doc.Info.Version != "1.2.3" || doc.Paths["/api/v1/status"] == nil {
			t.Errorf("doc = %+v", doc)
		}
	})

	t.Run("Versioned paths", func(t *testing.T) {
		f := newFixture(t, "human:ana", "")
		_, data := f.do(http.MethodGet, "/openapi.json", "", nil)
		var doc struct {
			Paths map[string]any `json:"paths"`
		}
		if err := json.Unmarshal(data, &doc); err != nil {
			t.Fatal(err)
		}
		for path := range doc.Paths {
			if !strings.HasPrefix(path, "/api/v1/") {
				t.Errorf("path %q is not versioned", path)
			}
		}
		for _, path := range []string{"/openapi.yaml", "/status", "/docs", "/schemas/x", "/"} {
			if res, _ := f.do(http.MethodGet, path, "", nil); res.StatusCode != http.StatusNotFound {
				t.Errorf("%s = %d", path, res.StatusCode)
			}
		}
	})

	t.Run("The actor comes from the command line", func(t *testing.T) {
		f := newFixture(t, "human:ana", "")
		res, data := f.do(http.MethodPost, "/api/v1/nodes/ticket-a-3f1/notes", `{"text":"hello"}`, nil)
		if res.StatusCode != http.StatusOK {
			t.Fatalf("note = %d %s", res.StatusCode, data)
		}
		var doc map[string]any
		_ = json.Unmarshal(data, &doc)
		if doc["actor"] != "human:ana" || doc["type"] != "note" || doc["path"] == "" || doc["event"] == "" {
			t.Errorf("doc = %v", doc)
		}
		if evs := f.events("ticket-a-3f1"); len(evs) != 1 || !strings.Contains(evs[0], "actor: human:ana") {
			t.Errorf("events = %v", evs)
		}
	})

	t.Run("A request cannot change the actor", func(t *testing.T) {
		f := newFixture(t, "human:ana", "")
		res, data := f.do(http.MethodPost, "/api/v1/nodes/ticket-a-3f1/notes", `{"text":"hello","actor":"human:eve"}`, map[string]string{"X-Actor": "human:eve", "Actor": "human:eve", "TKT_ACTOR": "human:eve"})
		if res.StatusCode != http.StatusOK {
			t.Fatalf("note = %d %s", res.StatusCode, data)
		}
		evs := f.events("ticket-a-3f1")
		if len(evs) != 1 || !strings.Contains(evs[0], "actor: human:ana") || strings.Contains(evs[0], "eve") {
			t.Errorf("events = %v", evs)
		}
	})

	t.Run("Human-only rules apply to the server's actor", func(t *testing.T) {
		f := newFixture(t, "agent:claude", "")
		res, data := f.do(http.MethodPost, "/api/v1/nodes/plan-p-3f2/approve", `{}`, nil)
		var doc map[string]any
		_ = json.Unmarshal(data, &doc)
		if res.StatusCode != http.StatusUnprocessableEntity || doc["kind"] != "policy" || doc["message"] == "" {
			t.Errorf("approve = %d %s", res.StatusCode, data)
		}
		if evs := f.events("plan-p-3f2"); len(evs) != 0 {
			t.Errorf("events = %v", evs)
		}
		human := newFixture(t, "human:ana", "")
		if res, data := human.do(http.MethodPost, "/api/v1/nodes/plan-p-3f2/approve", `{}`, nil); res.StatusCode != http.StatusOK {
			t.Errorf("human approve = %d %s", res.StatusCode, data)
		}
	})

	t.Run("Unknown nodes and bad bodies use the error body", func(t *testing.T) {
		f := newFixture(t, "human:ana", "")
		res, data := f.do(http.MethodPost, "/api/v1/nodes/nope-zzz/notes", `{"text":"x"}`, nil)
		var doc map[string]any
		_ = json.Unmarshal(data, &doc)
		if res.StatusCode != http.StatusNotFound || doc["kind"] != "not_found" || doc["message"] == "" {
			t.Errorf("unknown = %d %s", res.StatusCode, data)
		}
		res, data = f.do(http.MethodPost, "/api/v1/nodes/ticket-a-3f1/notes", `{"text":""}`, nil)
		doc = nil
		_ = json.Unmarshal(data, &doc)
		if res.StatusCode != http.StatusBadRequest || doc["kind"] != "usage" {
			t.Errorf("empty text = %d %s", res.StatusCode, data)
		}
	})

	t.Run("Concurrent writes", func(t *testing.T) {
		f := newFixture(t, "human:ana", "")
		const n = 20
		var wg sync.WaitGroup
		codes := make([]int, n)
		for i := range n {
			wg.Add(1)
			go func() {
				defer wg.Done()
				res, _ := f.do(http.MethodPost, "/api/v1/nodes/ticket-a-3f1/notes", fmt.Sprintf(`{"text":"note %d"}`, i), nil)
				codes[i] = res.StatusCode
			}()
		}
		wg.Wait()
		for i, c := range codes {
			if c != http.StatusOK {
				t.Errorf("write %d = %d", i, c)
			}
		}
		evs := f.events("ticket-a-3f1")
		if len(evs) != n {
			t.Fatalf("events = %d", len(evs))
		}
		for _, e := range evs {
			if !strings.HasPrefix(e, "---\ntype: note\nactor: human:ana\n") || !strings.Contains(e, "note ") {
				t.Errorf("damaged event:\n%s", e)
			}
		}
	})
}

func TestServerStaleCheck(t *testing.T) {
	t.Run("A stale check is reused for a moment and dropped by a write", func(t *testing.T) {
		git := &countingGit{}
		f := newFixtureGit(t, "human:ana", "", git)
		for range 3 {
			if res, data := f.do(http.MethodGet, "/api/v1/check?stale=true", "", nil); res.StatusCode != http.StatusOK || !strings.Contains(string(data), "TKT-W115") {
				t.Fatalf("check = %d %s", res.StatusCode, data)
			}
		}
		if got := git.count(); got != 1 {
			t.Errorf("history lookups = %d, want 1", got)
		}
		if res, data := f.do(http.MethodPost, "/api/v1/nodes/ticket-a-3f1/notes", `{"text":"x"}`, nil); res.StatusCode != http.StatusOK {
			t.Fatalf("note = %d %s", res.StatusCode, data)
		}
		f.do(http.MethodGet, "/api/v1/check?stale=true", "", nil)
		if got := git.count(); got != 2 {
			t.Errorf("history lookups after a write = %d, want 2", got)
		}
		f.do(http.MethodGet, "/api/v1/check", "", nil)
		f.do(http.MethodGet, "/api/v1/check", "", nil)
		if got := git.count(); got != 2 {
			t.Errorf("a plain check must not read history, lookups = %d", got)
		}
	})
}
