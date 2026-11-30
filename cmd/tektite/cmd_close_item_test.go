package main

import (
	"strings"
	"testing"
)

type openItemsDoc struct {
	OpenItems []struct {
		Block    string `json:"block"`
		Closed   bool   `json:"closed"`
		Evidence string `json:"evidence"`
	} `json:"open_items"`
}

func openItemSandbox(t *testing.T, exitCode string) *sandbox {
	s := evidenceSandbox(t)
	s.node("auth-retry-3fa", idA, "ticket", "", "", "- [ ] <!-- g:01HZ3KB2 --> missing retry on 429\n- [ ] <!-- t:01HZ3KB3 --> plain item\n- [ ] <!-- g:01HZ3KB4 --> second gap")
	s.node("retry-banner-shot-5de", idB, "evidence", "auth-retry-3fa", "evidences: [auth-retry-3fa]\nclaim: retries on 429\nprovenance:\n  actor: human:jesus\n  commit: 3f2a9c1\n  exit_code: "+exitCode+"\n", "")
	return s
}

func TestCLI_CloseItem(t *testing.T) {
	t.Run("Evidence can close an open item", func(t *testing.T) {
		s := openItemSandbox(t, "0")
		res := s.tektite("close-gap", "auth-retry-3fa#01HZ3KB2", "--evidence", "retry-banner-shot-5de", "--json")
		if res.code != 0 {
			t.Fatalf("exit %d: %s", res.code, res.stderr)
		}
		var doc appended
		decode(t, res.stdout, &doc)
		if doc.Type != "close" {
			t.Fatalf("want a close event, got %q", doc.Type)
		}
		event := s.read(doc.Path)
		for _, want := range []string{"block: 01HZ3KB2", "evidence: retry-banner-shot-5de"} {
			if !strings.Contains(event, want) {
				t.Errorf("close event lacks %q:\n%s", want, event)
			}
		}
		var shown openItemsDoc
		decode(t, s.tektite("show", "auth-retry-3fa", "--json").stdout, &shown)
		states := map[string]bool{}
		for _, g := range shown.OpenItems {
			states[g.Block] = g.Closed
			if g.Block == "01HZ3KB2" && g.Evidence != "retry-banner-shot-5de" {
				t.Errorf("the closed gap should name its evidence, got %q", g.Evidence)
			}
		}
		if !states["01HZ3KB2"] || states["01HZ3KB4"] {
			t.Errorf("only the first gap should be closed, got %v", states)
		}
		if text := s.tektite("show", "auth-retry-3fa").stdout; !strings.Contains(text, "open item 01HZ3KB2: missing retry on 429 (closed by retry-banner-shot-5de)") {
			t.Errorf("text output should show the gap as closed:\n%s", text)
		}
	})

	t.Run("Failing evidence cannot close an open item", func(t *testing.T) {
		s := openItemSandbox(t, "1")
		res := s.tektite("close-gap", "auth-retry-3fa#01HZ3KB2", "--evidence", "retry-banner-shot-5de")
		if res.code != 2 {
			t.Fatalf("want exit 2, got %d: %s", res.code, res.stderr)
		}
		if files := eventFiles(t, s, "auth-retry-3fa"); len(files) != 0 {
			t.Errorf("no event should be appended, found %v", files)
		}
	})

	t.Run("Only an open item of the node can be closed", func(t *testing.T) {
		s := openItemSandbox(t, "0")
		if res := s.tektite("close-gap", "auth-retry-3fa#01HZ3KB2", "--evidence", "retry-banner-shot-5de"); res.code != 0 {
			t.Fatalf("first close: exit %d: %s", res.code, res.stderr)
		}
		before := len(eventFiles(t, s, "auth-retry-3fa"))
		for _, block := range []string{"01HZ3KB2", "01HZ3KB3", "01HZ3KBZ"} {
			res := s.tektite("close-gap", "auth-retry-3fa#"+block, "--evidence", "retry-banner-shot-5de")
			if res.code != 2 {
				t.Errorf("%s: want exit 2, got %d: %s", block, res.code, res.stderr)
			}
		}
		if after := len(eventFiles(t, s, "auth-retry-3fa")); after != before {
			t.Errorf("no event should be appended, %d became %d", before, after)
		}
	})

	t.Run("Closing an open item", func(t *testing.T) {
		s := openItemSandbox(t, "0")
		res := s.tektite("close-item", "auth-retry-3fa#01HZ3KB2", "--evidence", "retry-banner-shot-5de", "--json")
		if res.code != 0 {
			t.Fatalf("exit %d: %s", res.code, res.stderr)
		}
		var shown openItemsDoc
		decode(t, s.tektite("show", "auth-retry-3fa", "--json").stdout, &shown)
		if len(shown.OpenItems) != 2 || !shown.OpenItems[0].Closed || shown.OpenItems[0].Evidence != "retry-banner-shot-5de" {
			t.Errorf("open items = %+v", shown.OpenItems)
		}
	})

	t.Run("The old command still works for now", func(t *testing.T) {
		s := openItemSandbox(t, "0")
		res := s.tektite("close-gap", "auth-retry-3fa#01HZ3KB2", "--evidence", "retry-banner-shot-5de")
		if res.code != 0 || !strings.Contains(res.stderr, "close-gap is deprecated") {
			t.Errorf("result = %+v", res)
		}
	})

	t.Run("A gap node is unchanged", func(t *testing.T) {
		s := newSandbox(t)
		s.node("loose-end-3fa", idA, "gap", "", "", "left open")
		if res := s.as("agent:claude-opus/s-4f2a", "set-status", "loose-end-3fa", "done"); res.code != 0 {
			t.Errorf("result = %+v", res)
		}
	})

	t.Run("Output uses the new names", func(t *testing.T) {
		s := openItemSandbox(t, "0")
		if out := s.tektite("show", "auth-retry-3fa").stdout; !strings.Contains(out, "open item 01HZ3KB2") || strings.Contains(out, "gap 01HZ3KB2") {
			t.Errorf("show =\n%s", out)
		}
		if out := s.tektite("show", "auth-retry-3fa", "--json").stdout; !strings.Contains(out, `"open_items"`) || strings.Contains(out, `"gaps"`) {
			t.Errorf("json =\n%s", out)
		}
	})
}
