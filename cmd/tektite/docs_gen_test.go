package main

import (
	"flag"
	"os"
	"path/filepath"
	"testing"

	"github.com/spf13/cobra/doc"
)

var updateDocs = flag.Bool("update-docs", false, "regenerate docs/cli")

func readDir(t *testing.T, dir string) map[string]string {
	t.Helper()
	entries, err := os.ReadDir(dir)
	if err != nil && !os.IsNotExist(err) {
		t.Fatal(err)
	}
	out := map[string]string{}
	for _, e := range entries {
		data, err := os.ReadFile(filepath.Join(dir, e.Name()))
		if err != nil {
			t.Fatal(err)
		}
		out[e.Name()] = string(data)
	}
	return out
}

func TestDocsCLIReference(t *testing.T) {
	t.Run("The CLI reference is generated into docs/cli", func(t *testing.T) {
		root := (&app{}).newRoot()
		root.DisableAutoGenTag = true
		target := filepath.Join("..", "..", "docs", "cli")
		if *updateDocs {
			if err := os.RemoveAll(target); err != nil {
				t.Fatal(err)
			}
			if err := os.MkdirAll(target, 0o755); err != nil {
				t.Fatal(err)
			}
			if err := doc.GenMarkdownTree(root, target); err != nil {
				t.Fatal(err)
			}
			return
		}
		fresh := t.TempDir()
		if err := doc.GenMarkdownTree(root, fresh); err != nil {
			t.Fatal(err)
		}
		got, want := readDir(t, target), readDir(t, fresh)
		if _, ok := want["tektite.md"]; !ok || len(want) < 10 {
			t.Fatalf("generated %d pages", len(want))
		}
		for name, body := range want {
			if got[name] != body {
				t.Errorf("docs/cli/%s is stale: run `make docs`", name)
			}
		}
		for name := range got {
			if _, ok := want[name]; !ok {
				t.Errorf("docs/cli/%s has no command: run `make docs`", name)
			}
		}
	})

	t.Run("A stale CLI reference fails the check", func(t *testing.T) {
		root := (&app{}).newRoot()
		root.DisableAutoGenTag = true
		root.Short = "changed"
		fresh := t.TempDir()
		if err := doc.GenMarkdownTree(root, fresh); err != nil {
			t.Fatal(err)
		}
		got := readDir(t, filepath.Join("..", "..", "docs", "cli"))
		if got["tektite.md"] == readDir(t, fresh)["tektite.md"] {
			t.Error("a changed description must differ from the committed page")
		}
	})
}
