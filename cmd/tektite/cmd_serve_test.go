package main

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"regexp"
	"strings"
	"sync"
	"testing"
	"time"
)

type syncBuffer struct {
	mu  sync.Mutex
	buf bytes.Buffer
}

func (b *syncBuffer) Write(p []byte) (int, error) {
	b.mu.Lock()
	defer b.mu.Unlock()
	n, err := b.buf.Write(p)
	if err != nil {
		return n, fmt.Errorf("write buffer: %w", err)
	}
	return n, nil
}

func (b *syncBuffer) String() string {
	b.mu.Lock()
	defer b.mu.Unlock()
	return b.buf.String()
}

type liveServer struct {
	out, err *syncBuffer
	base     string
	stop     func() int
}

var listeningLine = regexp.MustCompile(`listening on (http://\S+) as (\S+)`)

func (s *sandbox) serve(cwd string, args ...string) liveServer {
	s.t.Helper()
	ctx, cancel := context.WithCancel(context.Background())
	out, errw := &syncBuffer{}, &syncBuffer{}
	done := make(chan int, 1)
	go func() {
		done <- run(append([]string{"serve"}, args...), env{
			ctx: ctx, in: strings.NewReader(""), out: out, err: errw, cwd: cwd,
			now: func() time.Time { return s.now }, rand: s.rng,
			getenv:  func(k string) string { return s.env[k] },
			gitUser: func() string { return s.git },
			gitHead: func() string { return "abc1234" },
		})
	}()
	live := liveServer{out: out, err: errw}
	live.stop = func() int {
		cancel()
		select {
		case code := <-done:
			return code
		case <-time.After(10 * time.Second):
			s.t.Fatal("server did not stop")
			return -1
		}
	}
	deadline := time.After(5 * time.Second)
	for {
		if m := listeningLine.FindStringSubmatch(out.String()); m != nil {
			live.base = m[1]
			return live
		}
		select {
		case code := <-done:
			s.t.Fatalf("server exited with %d: %s %s", code, out.String(), errw.String())
		case <-deadline:
			cancel()
			s.t.Fatalf("server did not start: %q %q", out.String(), errw.String())
		case <-time.After(10 * time.Millisecond):
		}
	}
}

func (l liveServer) status(t *testing.T) map[string]any {
	t.Helper()
	res, err := http.Get(l.base + "/api/v1/status")
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = res.Body.Close() }()
	data, _ := io.ReadAll(res.Body)
	var doc map[string]any
	if err := json.Unmarshal(data, &doc); err != nil {
		t.Fatalf("status = %s", data)
	}
	return doc
}

func TestCLI_Serve(t *testing.T) {
	t.Run("Binding to the local machine by default", func(t *testing.T) {
		if !strings.HasPrefix(defaultServeAddr, "127.0.0.1:") {
			t.Fatalf("default address = %s", defaultServeAddr)
		}
		s := newSandbox(t)
		s.env = map[string]string{"TKT_ACTOR": "human:ana"}
		live := s.serve(s.root, "--addr", "127.0.0.1:0")
		if !strings.HasPrefix(live.base, "http://127.0.0.1:") || live.err.String() != "" {
			t.Errorf("base = %q, stderr = %q", live.base, live.err.String())
		}
		if code := live.stop(); code != 0 {
			t.Errorf("exit = %d", code)
		}
	})

	t.Run("Binding elsewhere is explicit", func(t *testing.T) {
		s := newSandbox(t)
		live := s.serve(s.root, "--addr", "0.0.0.0:0")
		if !strings.Contains(live.err.String(), "does not authenticate requests") {
			t.Errorf("stderr = %q", live.err.String())
		}
		live.stop()
	})

	t.Run("The server needs a repository", func(t *testing.T) {
		s := newSandbox(t)
		got := s.tektiteIn(t.TempDir(), "", "serve", "--addr", "127.0.0.1:0")
		if got.code != exitNotFound || !strings.Contains(got.stderr, "tektite init") {
			t.Errorf("result = %+v", got)
		}
	})

	t.Run("No actor given", func(t *testing.T) {
		s := newSandbox(t)
		s.env = map[string]string{"TKT_ACTOR": "agent:from-env"}
		live := s.serve(s.root, "--addr", "127.0.0.1:0")
		if got := live.status(t)["actor"]; got != "agent:from-env" {
			t.Errorf("actor = %v", got)
		}
		live.stop()
		s.env = nil
		live = s.serve(s.root, "--addr", "127.0.0.1:0", "--actor", "human:ana")
		if got := live.status(t)["actor"]; got != "human:ana" {
			t.Errorf("actor = %v", got)
		}
		live.stop()
	})

	t.Run("Shutting down", func(t *testing.T) {
		s := newSandbox(t)
		live := s.serve(s.root, "--addr", "127.0.0.1:0")
		if code := live.stop(); code != 0 {
			t.Errorf("exit = %d", code)
		}
		if _, err := http.Get(live.base + "/api/v1/status"); err == nil {
			t.Error("server still answers after shutdown")
		}
	})
}
