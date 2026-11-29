package server

import (
	"context"
	"net/http"
	"sync"
	"time"

	"github.com/danielgtaylor/huma/v2"

	"github.com/tektite-tracker/tektite/internal/bundle"
	"github.com/tektite-tracker/tektite/internal/check"
	"github.com/tektite-tracker/tektite/internal/service"
	"github.com/tektite-tracker/tektite/internal/view"
)

const (
	anyKind       = "any"
	staleCheckTTL = 2 * time.Second
)

type checkCache struct {
	mu    sync.Mutex
	byKey map[checkKey]checkEntry
}

type body[T any] struct {
	Body T
}

type listInput struct {
	Kind       string   `query:"kind" doc:"only nodes of this kind"`
	Status     string   `query:"status" doc:"only nodes with this status"`
	Label      []string `query:"label" doc:"only nodes with any of these labels"`
	Priority   []string `query:"priority" doc:"only nodes with any of these priorities"`
	Under      string   `query:"under" doc:"only descendants of this node"`
	Needs      string   `query:"needs" doc:"only nodes waiting on a human: approval, override or review"`
	Blocked    bool     `query:"blocked" doc:"only nodes held by an open blocker"`
	Archived   bool     `query:"archived" doc:"include archived nodes"`
	Superseded bool     `query:"superseded" doc:"include superseded and archived nodes, like ls --all"`
}

type refInput struct {
	Ref string `path:"ref"`
}

type contextInput struct {
	Ref      string `path:"ref"`
	Budget   int    `query:"budget" minimum:"0" doc:"token budget, the configured one when 0"`
	Archived bool   `query:"archived" doc:"include archived nodes in the bundle"`
}

type nextInput struct {
	Kind  string `query:"kind" default:"ticket" doc:"only nodes of this kind, or any for every kind"`
	Limit int    `query:"limit" default:"1" minimum:"1" doc:"how many nodes to return"`
}

type checkInput struct {
	Stale    bool `query:"stale" doc:"also report evidence that later commits may have outdated"`
	Archived bool `query:"archived" doc:"also check archived nodes"`
}

type checkKey struct {
	stale, archived bool
}

type checkEntry struct {
	at     time.Time
	report check.Report
}

func (s *server) checked(stale, archived bool) (check.Report, error) {
	if !stale {
		return s.opts.Service.Check(stale, archived)
	}
	key := checkKey{stale, archived}
	s.checks.mu.Lock()
	defer s.checks.mu.Unlock()
	if e, ok := s.checks.byKey[key]; ok && time.Since(e.at) < staleCheckTTL {
		return e.report, nil
	}
	rep, err := s.opts.Service.Check(stale, archived)
	if err != nil {
		return rep, err
	}
	if s.checks.byKey == nil {
		s.checks.byKey = map[checkKey]checkEntry{}
	}
	s.checks.byKey[key] = checkEntry{at: time.Now(), report: rep}
	return rep, nil
}

func (s *server) forgetChecks() {
	s.checks.mu.Lock()
	defer s.checks.mu.Unlock()
	s.checks.byKey = nil
}

func get(api huma.API, id, path, summary string) huma.Operation {
	return huma.Operation{OperationID: id, Method: http.MethodGet, Path: apiPrefix + path, Summary: summary}
}

func (s *server) registerReads(api huma.API) {
	huma.Register(api, get(api, "list-nodes", "/nodes", "List nodes, like ls --json"),
		func(_ context.Context, in *listInput) (*body[[]view.ListItem], error) {
			items, err := s.opts.Service.List(service.ListInput{
				Kind: in.Kind, Status: in.Status, Under: in.Under, All: in.Superseded, Needs: in.Needs,
				Labels: in.Label, Priority: in.Priority, Blocked: in.Blocked, Archived: in.Archived,
			})
			if err != nil {
				return nil, toAPIError(err)
			}
			return &body[[]view.ListItem]{Body: items}, nil
		})
	huma.Register(api, get(api, "show-node", "/nodes/{ref}", "Show a node with its state, like show --json"),
		func(_ context.Context, in *refInput) (*body[view.ShowDoc], error) {
			doc, err := s.opts.Service.Show(in.Ref)
			if err != nil {
				return nil, toAPIError(err)
			}
			return &body[view.ShowDoc]{Body: doc}, nil
		})
	huma.Register(api, get(api, "node-context", "/nodes/{ref}/context", "Build the context bundle of a node, like context --json"),
		func(_ context.Context, in *contextInput) (*body[*bundle.Bundle], error) {
			b, err := s.opts.Service.Context(in.Ref, in.Budget, in.Archived)
			if err != nil {
				return nil, toAPIError(err)
			}
			return &body[*bundle.Bundle]{Body: b}, nil
		})
	huma.Register(api, get(api, "explain-policy", "/nodes/{ref}/policy", "List the gates that apply to a node, like policy explain --json"),
		func(_ context.Context, in *refInput) (*body[*service.Explained], error) {
			ex, err := s.opts.Service.Explain(in.Ref)
			if err != nil {
				return nil, toAPIError(err)
			}
			return &body[*service.Explained]{Body: ex}, nil
		})
	huma.Register(api, get(api, "show-policy", "/policy", "List the policy gates"),
		func(context.Context, *struct{}) (*body[*service.PolicyDoc], error) {
			doc, err := s.opts.Service.Policy()
			if err != nil {
				return nil, toAPIError(err)
			}
			return &body[*service.PolicyDoc]{Body: doc}, nil
		})
	huma.Register(api, get(api, "next-nodes", "/next", "Show the best nodes to work on next, like next --json"),
		func(_ context.Context, in *nextInput) (*body[[]view.NextItem], error) {
			kind, limit := in.Kind, in.Limit
			if kind == anyKind {
				kind = ""
			}
			list, _, err := s.opts.Service.Next(kind, s.opts.Actor)
			if err != nil {
				return nil, toAPIError(err)
			}
			if len(list) == 0 {
				return nil, &apiError{Status: http.StatusNotFound, Kind: service.KindNotFound.String(), Message: "nothing is available", Hint: "create a ticket with `tektite new ticket` or release a claim"}
			}
			list = list[:min(limit, len(list))]
			items := make([]view.NextItem, 0, len(list))
			for _, nf := range list {
				items = append(items, view.NewNextItem(nf))
			}
			return &body[[]view.NextItem]{Body: items}, nil
		})
	huma.Register(api, get(api, "check", "/check", "Report problems in the repository, like check --json"),
		func(_ context.Context, in *checkInput) (*body[check.Report], error) {
			rep, err := s.checked(in.Stale, in.Archived)
			if err != nil {
				return nil, toAPIError(err)
			}
			return &body[check.Report]{Body: rep}, nil
		})
}
