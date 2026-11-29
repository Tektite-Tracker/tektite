package server

import (
	"context"
	"net/http"
	"path/filepath"
	"strings"
	"sync"

	"github.com/danielgtaylor/huma/v2"
	"github.com/danielgtaylor/huma/v2/adapters/humago"

	"github.com/tektite-tracker/tektite/internal/service"
	"github.com/tektite-tracker/tektite/parse"
)

const (
	APIVersion = "v1"
	apiPrefix  = "/api/v1"
	specPath   = "/openapi.json"
)

type Options struct {
	Service    *service.Service
	Actor      string
	AllowRun   bool
	CORSOrigin string
	Version    string
	Head       func() string
}

type server struct {
	opts Options
	mu   sync.Mutex
}

func New(opts Options) http.Handler {
	s := &server{opts: opts}
	huma.NewError = newError
	mux := http.NewServeMux()
	cfg := huma.DefaultConfig("tektite", opts.Version)
	cfg.OpenAPIPath = "/openapi"
	cfg.DocsPath = ""
	cfg.SchemasPath = ""
	cfg.CreateHooks = nil
	api := humago.New(mux, cfg)
	s.register(api)
	return s.guard(mux)
}

func (s *server) guard(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != specPath && !strings.HasPrefix(r.URL.Path, apiPrefix+"/") {
			http.NotFound(w, r)
			return
		}
		if origin := r.Header.Get("Origin"); origin != "" && origin == s.opts.CORSOrigin {
			h := w.Header()
			h.Add("Vary", "Origin")
			h.Set("Access-Control-Allow-Origin", origin)
			if r.Method == http.MethodOptions {
				h.Set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
				h.Set("Access-Control-Allow-Headers", "Content-Type")
				w.WriteHeader(http.StatusNoContent)
				return
			}
		}
		next.ServeHTTP(w, r)
	})
}

func (s *server) write(fn func(*service.Service) (*service.Appended, error)) (*writeOutput, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	res, err := fn(s.opts.Service)
	if err != nil {
		return nil, toAPIError(err)
	}
	return &writeOutput{Body: toWriteBody(res)}, nil
}

type statusBody struct {
	APIVersion string `json:"api_version"`
	Version    string `json:"version"`
	Repository string `json:"repository"`
	Commit     string `json:"commit"`
	Actor      string `json:"actor"`
	AllowRun   bool   `json:"allow_run"`
}

type statusOutput struct {
	Body statusBody
}

type writeBody struct {
	Ref      string             `json:"ref"`
	Event    string             `json:"event"`
	Type     string             `json:"type"`
	Actor    string             `json:"actor"`
	At       string             `json:"at"`
	Path     string             `json:"path"`
	Warnings []parse.Diagnostic `json:"warnings"`
}

type writeOutput struct {
	Body writeBody
}

func toWriteBody(a *service.Appended) writeBody {
	warnings := append([]parse.Diagnostic{}, a.Warnings...)
	return writeBody{Ref: a.Ref, Event: a.Event, Type: a.Type, Actor: a.Actor, At: a.At, Path: a.Path, Warnings: warnings}
}

type noteInput struct {
	Ref  string `path:"ref"`
	Body struct {
		_    struct{} `additionalProperties:"true"`
		Text string   `json:"text" minLength:"1"`
	}
}

type approveInput struct {
	Ref  string `path:"ref"`
	Body struct {
		_        struct{} `additionalProperties:"true"`
		Revision int      `json:"revision,omitempty" minimum:"1"`
	}
}

func (s *server) register(api huma.API) {
	huma.Register(api, huma.Operation{OperationID: "status", Method: http.MethodGet, Path: apiPrefix + "/status", Summary: "Describe this server"},
		func(context.Context, *struct{}) (*statusOutput, error) {
			return &statusOutput{Body: statusBody{
				APIVersion: APIVersion, Version: s.opts.Version, Repository: filepath.Base(s.opts.Service.Repo.Root),
				Commit: s.opts.Head(), Actor: s.opts.Actor, AllowRun: s.opts.AllowRun,
			}}, nil
		})
	huma.Register(api, huma.Operation{OperationID: "add-note", Method: http.MethodPost, Path: apiPrefix + "/nodes/{ref}/notes", Summary: "Add a note to a node"},
		func(_ context.Context, in *noteInput) (*writeOutput, error) {
			return s.write(func(svc *service.Service) (*service.Appended, error) {
				return svc.Note(service.NoteInput{Ref: in.Ref, Text: in.Body.Text, Actor: s.opts.Actor})
			})
		})
	huma.Register(api, huma.Operation{OperationID: "approve", Method: http.MethodPost, Path: apiPrefix + "/nodes/{ref}/approve", Summary: "Approve the current revision of a plan"},
		func(_ context.Context, in *approveInput) (*writeOutput, error) {
			return s.write(func(svc *service.Service) (*service.Appended, error) {
				return svc.Approve(service.ApproveInput{Ref: in.Ref, Actor: s.opts.Actor, Revision: in.Body.Revision})
			})
		})
}
