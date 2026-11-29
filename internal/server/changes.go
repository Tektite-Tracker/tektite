package server

import (
	"context"
	"encoding/json"
	"fmt"
	"io/fs"
	"net/http"
	"path/filepath"
	"slices"
	"strings"
	"sync"
	"time"
)

const (
	defaultPoll      = 200 * time.Millisecond
	defaultKeepAlive = 15 * time.Second
	maxBurst         = 2 * time.Second
	clientBuffer     = 32
	policyFile       = "policy.md"
	changeNode       = "node"
	changeEvent      = "event"
	changePolicy     = "policy"
)

type change struct {
	Refs    []string `json:"refs"`
	Changed []string `json:"changed"`
}

type fileSig struct {
	mod  time.Time
	size int64
}

type hub struct {
	dir  string
	poll time.Duration
	ctx  context.Context
	mu   sync.Mutex
	subs map[chan change]struct{}
	stop context.CancelFunc
}

func newHub(ctx context.Context, dir string, poll time.Duration) *hub {
	if poll <= 0 {
		poll = defaultPoll
	}
	return &hub{dir: dir, poll: poll, ctx: ctx, subs: map[chan change]struct{}{}}
}

func (h *hub) subscribe() chan change {
	h.mu.Lock()
	defer h.mu.Unlock()
	ch := make(chan change, clientBuffer)
	h.subs[ch] = struct{}{}
	if len(h.subs) == 1 {
		ctx, cancel := context.WithCancel(h.ctx)
		h.stop = cancel
		go h.watch(ctx, h.scan())
	}
	return ch
}

func (h *hub) unsubscribe(ch chan change) {
	h.mu.Lock()
	defer h.mu.Unlock()
	delete(h.subs, ch)
	h.idle()
}

func (h *hub) idle() {
	if len(h.subs) == 0 && h.stop != nil {
		h.stop()
		h.stop = nil
	}
}

func (h *hub) publish(c change) {
	h.mu.Lock()
	defer h.mu.Unlock()
	for ch := range h.subs {
		select {
		case ch <- c:
		default:
			delete(h.subs, ch)
			close(ch)
		}
	}
	h.idle()
}

func (h *hub) scan() map[string]fileSig {
	out := map[string]fileSig{}
	_ = filepath.WalkDir(h.dir, func(path string, d fs.DirEntry, err error) error {
		if err != nil || d.IsDir() {
			return nil
		}
		if info, err := d.Info(); err == nil {
			out[path] = fileSig{info.ModTime(), info.Size()}
		}
		return nil
	})
	return out
}

func (h *hub) watch(ctx context.Context, prev map[string]fileSig) {
	tick := time.NewTicker(h.poll)
	defer tick.Stop()
	pending := map[string]bool{}
	var first time.Time
	for {
		select {
		case <-ctx.Done():
			return
		case <-tick.C:
		}
		cur := h.scan()
		moved := false
		for p, sig := range cur {
			if old, ok := prev[p]; !ok || old != sig {
				pending[p], moved = true, true
			}
		}
		for p := range prev {
			if _, ok := cur[p]; !ok {
				pending[p], moved = true, true
			}
		}
		prev = cur
		if moved && first.IsZero() {
			first = time.Now()
		}
		if len(pending) > 0 && (!moved || time.Since(first) >= maxBurst) {
			h.publish(h.classify(pending))
			pending, first = map[string]bool{}, time.Time{}
		}
	}
}

func (h *hub) classify(paths map[string]bool) change {
	refs, kinds := map[string]bool{}, map[string]bool{}
	for p := range paths {
		rel, err := filepath.Rel(h.dir, p)
		if err != nil {
			continue
		}
		parts := strings.Split(filepath.ToSlash(rel), "/")
		if parts[0] == "archive" {
			parts = parts[1:]
		}
		switch {
		case len(parts) == 1 && parts[0] == policyFile:
			kinds[changePolicy] = true
		case len(parts) >= 2 && parts[0] == "nodes" && strings.HasSuffix(parts[len(parts)-1], ".md"):
			refs[strings.TrimSuffix(parts[len(parts)-1], ".md")], kinds[changeNode] = true, true
		case len(parts) >= 3 && parts[0] == "events":
			refs[parts[1]], kinds[changeEvent] = true, true
		}
	}
	c := change{Refs: []string{}, Changed: []string{}}
	for r := range refs {
		c.Refs = append(c.Refs, r)
	}
	for k := range kinds {
		c.Changed = append(c.Changed, k)
	}
	slices.Sort(c.Refs)
	slices.Sort(c.Changed)
	return c
}

func (s *server) changes(w http.ResponseWriter, r *http.Request) {
	rc := http.NewResponseController(w)
	h := w.Header()
	h.Set("Content-Type", "text/event-stream")
	h.Set("Cache-Control", "no-cache")
	h.Set("X-Accel-Buffering", "no")
	w.WriteHeader(http.StatusOK)
	ch := s.hub.subscribe()
	defer s.hub.unsubscribe(ch)
	send := func(format string, args ...any) bool {
		if _, err := fmt.Fprintf(w, format, args...); err != nil {
			return false
		}
		return rc.Flush() == nil
	}
	if !send("retry: 2000\nevent: reset\ndata: {}\n\n") {
		return
	}
	keep := time.NewTicker(s.keepAlive)
	defer keep.Stop()
	for {
		select {
		case <-r.Context().Done():
			return
		case <-s.hub.ctx.Done():
			return
		case <-keep.C:
			if !send(": keep-alive\n\n") {
				return
			}
		case c, ok := <-ch:
			if !ok {
				return
			}
			data, _ := json.Marshal(c)
			if !send("event: change\ndata: %s\n\n", data) {
				return
			}
		}
	}
}
