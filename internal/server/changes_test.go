package server_test

import (
	"bufio"
	"context"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"testing"
	"time"

	"github.com/tektite-tracker/tektite/internal/server"
)

type stream struct {
	lines chan string
	res   *http.Response
}

func (f *fixture) stream(t *testing.T, headers map[string]string) *stream {
	t.Helper()
	ctx, cancel := context.WithCancel(context.Background())
	req, _ := http.NewRequestWithContext(ctx, http.MethodGet, f.ts.URL+"/api/v1/changes", nil)
	for k, v := range headers {
		req.Header.Set(k, v)
	}
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		cancel()
		t.Fatal(err)
	}
	st := &stream{lines: make(chan string, 256), res: res}
	t.Cleanup(func() { cancel(); _ = res.Body.Close() })
	go func() {
		sc := bufio.NewScanner(res.Body)
		for sc.Scan() {
			st.lines <- sc.Text()
		}
		close(st.lines)
	}()
	return st
}

func (st *stream) next(t *testing.T, prefix string) string {
	t.Helper()
	deadline := time.After(3 * time.Second)
	for {
		select {
		case l, ok := <-st.lines:
			if !ok {
				t.Fatalf("stream closed waiting for %q", prefix)
			}
			if strings.HasPrefix(l, prefix) {
				return l
			}
		case <-deadline:
			t.Fatalf("no %q line in time", prefix)
		}
	}
}

func (f *fixture) touch(rel, content string) {
	f.t.Helper()
	p := filepath.Join(f.root, ".tektite", rel)
	if err := os.MkdirAll(filepath.Dir(p), 0o755); err != nil {
		f.t.Fatal(err)
	}
	if err := os.WriteFile(p, []byte(content), 0o644); err != nil {
		f.t.Fatal(err)
	}
}

func fast(o *server.Options) {
	o.Poll = 20 * time.Millisecond
	o.KeepAlive = 80 * time.Millisecond
}

func TestServerChanges(t *testing.T) {
	t.Run("A change stream", func(t *testing.T) {
		f := newFixture(t, "human:ana", "", fast)
		st := f.stream(t, nil)
		if ct := st.res.Header.Get("Content-Type"); !strings.HasPrefix(ct, "text/event-stream") {
			t.Errorf("content type = %q", ct)
		}
		if st.res.StatusCode != http.StatusOK {
			t.Errorf("status = %d", st.res.StatusCode)
		}
	})

	t.Run("A file changes on disk", func(t *testing.T) {
		f := newFixture(t, "human:ana", "", fast)
		st := f.stream(t, nil)
		st.next(t, "event: reset")
		f.touch("events/ticket-a-3f1/01HZ3M0A1B2C3D4E5F6G7H8J01.md", "---\ntype: note\nactor: human:x\nat: 2026-11-27T10:00:00Z\n---\nhi\n")
		st.next(t, "event: change")
		data := st.next(t, "data:")
		if !strings.Contains(data, `"refs":["ticket-a-3f1"]`) || !strings.Contains(data, `"changed":["event"]`) {
			t.Errorf("data = %s", data)
		}
		f.touch("nodes/plan-p-3f2.md", "---\nid: "+planID+"\nkind: plan\ntitle: Renamed\n---\nBody\n")
		f.touch("policy.md", "---\nversion: 1\ngates: []\n---\n")
		st.next(t, "event: change")
		data = st.next(t, "data:")
		if !strings.Contains(data, `"plan-p-3f2"`) || !strings.Contains(data, `"node"`) || !strings.Contains(data, `"policy"`) {
			t.Errorf("data = %s", data)
		}
	})

	t.Run("Bursts are combined", func(t *testing.T) {
		f := newFixture(t, "human:ana", "", fast)
		st := f.stream(t, nil)
		st.next(t, "event: reset")
		for i := range 5 {
			f.touch("events/ticket-a-3f1/01HZ3M0A1B2C3D4E5F6G7H8J0"+strconv.Itoa(i)+".md", "---\ntype: note\nactor: human:x\nat: 2026-11-27T10:00:00Z\n---\nn\n")
		}
		st.next(t, "event: change")
		data := st.next(t, "data:")
		if !strings.Contains(data, "ticket-a-3f1") {
			t.Errorf("data = %s", data)
		}
		changes := 0
		quiet := time.After(400 * time.Millisecond)
	drain:
		for {
			select {
			case l := <-st.lines:
				if strings.HasPrefix(l, "event: change") {
					changes++
				}
			case <-quiet:
				break drain
			}
		}
		if changes != 0 {
			t.Errorf("%d more change events for one burst", changes)
		}
	})

	t.Run("The stream stays open", func(t *testing.T) {
		f := newFixture(t, "human:ana", "", fast)
		st := f.stream(t, nil)
		st.next(t, ": keep-alive")
		st.next(t, ": keep-alive")
	})

	t.Run("A client that reconnects", func(t *testing.T) {
		f := newFixture(t, "human:ana", "", fast)
		first := f.stream(t, nil)
		first.next(t, "event: reset")
		second := f.stream(t, map[string]string{"Last-Event-ID": "7"})
		second.next(t, "event: reset")
	})

	t.Run("The stream keeps the host and origin checks", func(t *testing.T) {
		f := newFixture(t, "human:ana", "", fast)
		res, _ := f.do(http.MethodGet, "/api/v1/changes", "", map[string]string{"Origin": "http://evil.example"})
		if res.StatusCode != http.StatusForbidden {
			t.Errorf("foreign origin = %d", res.StatusCode)
		}
		res, _ = f.do(http.MethodGet, "/api/v1/changes", "", map[string]string{"Host": "evil.example"})
		if res.StatusCode != http.StatusForbidden {
			t.Errorf("foreign host = %d", res.StatusCode)
		}
	})
}
