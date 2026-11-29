package gitcli

import (
	"os"
	"os/exec"
	"path/filepath"
	"testing"
)

func TestCommitsOf(t *testing.T) {
	if _, err := exec.LookPath("git"); err != nil {
		t.Skip("git is not installed")
	}
	root := t.TempDir()
	run := func(args ...string) {
		t.Helper()
		c := exec.Command("git", append([]string{"-c", "user.name=t", "-c", "user.email=t@example.com"}, args...)...)
		c.Dir = root
		if out, err := c.CombinedOutput(); err != nil {
			t.Fatalf("git %v: %v\n%s", args, err, out)
		}
	}
	write := func(rel string) {
		t.Helper()
		path := filepath.Join(root, filepath.FromSlash(rel))
		if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(path, []byte(rel), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	run("init", "-q")
	write(".tektite/events/a/one.md")
	run("add", "-A")
	run("commit", "-q", "-m", "one")
	write(".tektite/events/a/two.md")
	run("add", "-A")
	run("commit", "-q", "-m", "two")
	write(".tektite/events/a/three.md")

	got := Git{Dir: t.TempDir()}.CommitsOf(root, []string{".tektite/events/a/one.md", ".tektite/events/a/two.md", ".tektite/events/a/three.md"})
	if got[".tektite/events/a/one.md"] == "" || got[".tektite/events/a/two.md"] == "" || got[".tektite/events/a/one.md"] == got[".tektite/events/a/two.md"] {
		t.Errorf("committed files = %v", got)
	}
	if c, ok := got[".tektite/events/a/three.md"]; ok {
		t.Errorf("uncommitted file has commit %q", c)
	}
}
