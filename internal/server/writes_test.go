package server_test

import (
	"encoding/json"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/tektite-tracker/tektite/internal/server"
)

func (f *fixture) post(path, body string) (int, map[string]any) {
	f.t.Helper()
	res, data := f.do(http.MethodPost, path, body, nil)
	var doc map[string]any
	_ = json.Unmarshal(data, &doc)
	return res.StatusCode, doc
}

func allowRun(o *server.Options) { o.AllowRun = true }

func TestServerWrites(t *testing.T) {
	t.Run("A write appends the same event as the CLI", func(t *testing.T) {
		f := newFixture(t, "human:ana", "")
		code, doc := f.post("/api/v1/nodes/ticket-a-3f1/status", `{"status":"active"}`)
		if code != http.StatusOK || doc["type"] != "set-status" || doc["actor"] != "human:ana" || doc["event"] == "" || doc["path"] == "" {
			t.Fatalf("status = %d %v", code, doc)
		}
		if evs := f.events("ticket-a-3f1"); len(evs) != 1 || !strings.Contains(evs[0], "type: set-status") || !strings.Contains(evs[0], "status: active") {
			t.Errorf("events = %v", evs)
		}
	})

	t.Run("Every verb has an endpoint", func(t *testing.T) {
		f := newFixture(t, "human:ana", "", allowRun)
		for _, c := range []struct{ path, body string }{
			{"/api/v1/nodes", `{"kind":"ticket","title":"New one","parent":"plan-p-3f2"}`},
			{"/api/v1/nodes/ticket-a-3f1/status", `{"status":"active"}`},
			{"/api/v1/nodes/ticket-a-3f1/notes", `{"text":"hi"}`},
			{"/api/v1/nodes/ticket-a-3f1/link", `{"rel":"blocks","target":"plan-p-3f2"}`},
			{"/api/v1/nodes/ticket-a-3f1/unlink", `{"rel":"blocks","target":"plan-p-3f2"}`},
			{"/api/v1/nodes/ticket-a-3f1/claim", `{"ttl":"10m"}`},
			{"/api/v1/nodes/ticket-a-3f1/heartbeat", `{}`},
			{"/api/v1/nodes/ticket-a-3f1/release", `{}`},
			{"/api/v1/nodes/plan-p-3f2/revisions", `{"body":"Second"}`},
			{"/api/v1/nodes/plan-p-3f2/approve", `{}`},
			{"/api/v1/nodes/ticket-a-3f1/evidence", `{"claim":"checked","run":"echo ok"}`},
		} {
			if code, doc := f.post(c.path, c.body); code != http.StatusOK {
				t.Errorf("%s = %d %v", c.path, code, doc)
			}
		}
		_, doc := f.post("/api/v1/nodes/ticket-a-3f1/evidence", `{"claim":"again","run":"echo ok"}`)
		if code, rerun := f.post("/api/v1/nodes/"+doc["evidence"].(string)+"/rerun", `{}`); code != http.StatusOK {
			t.Errorf("rerun = %d %v", code, rerun)
		}
	})

	t.Run("Running commands needs permission", func(t *testing.T) {
		f := newFixture(t, "human:ana", "")
		marker := filepath.Join(f.root, "ran")
		code, doc := f.post("/api/v1/nodes/ticket-a-3f1/evidence", `{"claim":"x","run":"touch `+marker+`"}`)
		if code != http.StatusForbidden || doc["kind"] != "forbidden" || doc["message"] == "" || doc["hint"] == "" {
			t.Errorf("run = %d %v", code, doc)
		}
		if code, doc := f.post("/api/v1/nodes/shot-5de/rerun", `{}`); code != http.StatusForbidden || doc["kind"] != "forbidden" {
			t.Errorf("rerun = %d %v", code, doc)
		}
		if _, err := os.Stat(marker); err == nil {
			t.Error("the command ran")
		}
	})

	t.Run("Running commands when allowed", func(t *testing.T) {
		f := newFixture(t, "human:ana", "", allowRun)
		code, doc := f.post("/api/v1/nodes/ticket-a-3f1/evidence", `{"claim":"echo works","run":"echo hello"}`)
		if code != http.StatusOK || doc["evidence"] == "" {
			t.Fatalf("run = %d %v", code, doc)
		}
		code, again := f.post("/api/v1/nodes/"+doc["evidence"].(string)+"/rerun", `{}`)
		if code != http.StatusOK || again["evidence"] == doc["evidence"] || again["evidence"] == "" {
			t.Errorf("rerun = %d %v", code, again)
		}
	})

	t.Run("The error body", func(t *testing.T) {
		f := newFixture(t, "agent:claude", "")
		if err := os.WriteFile(filepath.Join(f.root, ".tektite", "policy.md"), []byte("---\nversion: 1\ngates:\n  - name: plans require human approval before work\n    rule: plan-approval\n---\n"), 0o644); err != nil {
			t.Fatal(err)
		}
		code, doc := f.post("/api/v1/nodes/ticket-a-3f1/claim", `{}`)
		gates, _ := doc["gates"].([]any)
		if code != http.StatusUnprocessableEntity || doc["kind"] != "policy" || doc["message"] == "" || len(gates) != 1 {
			t.Fatalf("claim = %d %v", code, doc)
		}
		g, _ := gates[0].(map[string]any)
		if g["name"] == "" || g["rule"] != "plan-approval" || g["reason"] == nil || g["blocks"] != "claim" {
			t.Errorf("gate = %v", g)
		}
		code, doc = f.post("/api/v1/nodes/ticket-a-3f1/notes", `{"text":"hello","actor":"x"}`)
		_, ok := doc["warnings"].([]any)
		if code != http.StatusOK || !ok {
			t.Errorf("note = %d %v", code, doc)
		}
		code, doc = f.post("/api/v1/nodes/ticket-a-3f1/status", `{"status":"weird"}`)
		warnings, _ := doc["warnings"].([]any)
		if code != http.StatusOK || len(warnings) != 1 {
			t.Errorf("unknown status = %d %v", code, doc)
		}
	})

	t.Run("Kinds map to statuses", func(t *testing.T) {
		f := newFixture(t, "agent:claude", "")
		for _, c := range []struct {
			path, body, kind string
			status           int
		}{
			{"/api/v1/nodes/ticket-a-3f1/status", `{"status":" "}`, "usage", http.StatusBadRequest},
			{"/api/v1/nodes/nope-zzz/notes", `{"text":"x"}`, "not_found", http.StatusNotFound},
			{"/api/v1/nodes/ticket-a-3f1/release", `{}`, "conflict", http.StatusConflict},
			{"/api/v1/nodes/plan-p-3f2/approve", `{}`, "policy", http.StatusUnprocessableEntity},
			{"/api/v1/nodes/ticket-a-3f1/evidence", `{"claim":"x","run":"true"}`, "forbidden", http.StatusForbidden},
		} {
			if code, doc := f.post(c.path, c.body); code != c.status || doc["kind"] != c.kind {
				t.Errorf("%s = %d %v, want %d %s", c.path, code, doc, c.status, c.kind)
			}
		}
	})

	t.Run("A lease held by someone else", func(t *testing.T) {
		f := newFixture(t, "agent:b", "")
		dir := filepath.Join(f.root, ".tektite", "events", "ticket-a-3f1")
		if err := os.MkdirAll(dir, 0o755); err != nil {
			t.Fatal(err)
		}
		claim := "---\ntype: claim\nactor: agent:a\nat: " + time.Now().UTC().Format(time.RFC3339) + "\nttl: 30m\n---\n"
		if err := os.WriteFile(filepath.Join(dir, "01HZ3M0A1B2C3D4E5F6G7H8J01.md"), []byte(claim), 0o644); err != nil {
			t.Fatal(err)
		}
		code, doc := f.post("/api/v1/nodes/ticket-a-3f1/claim", `{}`)
		msg, _ := doc["message"].(string)
		if code != http.StatusConflict || doc["kind"] != "conflict" || !strings.Contains(msg, "agent:a") || !strings.Contains(msg, "until") {
			t.Errorf("second claim = %d %v", code, doc)
		}
	})
}
