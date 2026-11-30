package server

import (
	"cmp"
	"context"
	"encoding/json"
	"net"
	"net/http"
	"path/filepath"
	"strings"
	"sync"
	"time"

	"github.com/danielgtaylor/huma/v2"
	"github.com/danielgtaylor/huma/v2/adapters/humago"

	"github.com/tektite-tracker/tektite/internal/service"
	"github.com/tektite-tracker/tektite/parse"
)

const (
	APIVersion = "v1"
	apiPrefix  = "/api/v1"
	specPath   = "/openapi.json"
	headTTL    = time.Second
)

type Options struct {
	Service    *service.Service
	Actor      string
	AllowRun   bool
	CORSOrigin string
	Version    string
	Head       func() string
	AnyHost    bool

	Context   context.Context
	Poll      time.Duration
	KeepAlive time.Duration
}

type server struct {
	opts   Options
	mu     sync.Mutex
	head   headCache
	checks checkCache

	hub       *hub
	keepAlive time.Duration
}

func New(opts Options) http.Handler {
	ctx := opts.Context
	if ctx == nil {
		ctx = context.Background()
	}
	s := &server{opts: opts, head: headCache{get: opts.Head}, keepAlive: cmp.Or(opts.KeepAlive, defaultKeepAlive)}
	s.hub = newHub(ctx, opts.Service.Repo.Dir(), opts.Poll)
	mux := http.NewServeMux()
	cfg := huma.DefaultConfig("tektite", opts.Version)
	cfg.OpenAPIPath = "/openapi"
	cfg.DocsPath = ""
	cfg.SchemasPath = ""
	cfg.CreateHooks = nil
	api := humago.New(mux, cfg)
	s.register(api)
	s.registerReads(api)
	s.registerWrites(api)
	mux.HandleFunc("GET "+apiPrefix+"/changes", s.changes)
	return s.guard(mux)
}

func (s *server) guard(mux *http.ServeMux) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if !s.opts.AnyHost && !loopbackHost(r.Host) {
			writeError(w, http.StatusForbidden, "forbidden", "requests must use a loopback host name", "address the server as localhost or 127.0.0.1")
			return
		}
		origin := r.Header.Get("Origin")
		if origin != "" && origin != s.opts.CORSOrigin {
			writeError(w, http.StatusForbidden, "forbidden", "requests from this origin are not allowed", "start the server with --cors-origin "+origin+" to allow it")
			return
		}
		if r.URL.Path != specPath && !strings.HasPrefix(r.URL.Path, apiPrefix+"/") {
			writeError(w, http.StatusNotFound, service.KindNotFound.String(), "no such path: "+r.URL.Path, "endpoints live under "+apiPrefix+" and the OpenAPI document is at "+specPath)
			return
		}
		if origin != "" {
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
		if _, pattern := mux.Handler(r); pattern == "" {
			rec := &statusRecorder{header: http.Header{}, code: http.StatusOK}
			h, _ := mux.Handler(r)
			h.ServeHTTP(rec, r)
			if allow := rec.header.Get("Allow"); allow != "" {
				w.Header().Set("Allow", allow)
			}
			kind := service.KindNotFound.String()
			if rec.code == http.StatusMethodNotAllowed {
				kind = service.KindUsage.String()
			}
			writeError(w, rec.code, kind, strings.ToLower(http.StatusText(rec.code))+": "+r.Method+" "+r.URL.Path, "see "+specPath+" for the endpoints")
			return
		}
		mux.ServeHTTP(w, r)
	})
}

type statusRecorder struct {
	header http.Header
	code   int
}

func (r *statusRecorder) Header() http.Header         { return r.header }
func (r *statusRecorder) Write(p []byte) (int, error) { return len(p), nil }
func (r *statusRecorder) WriteHeader(code int)        { r.code = code }

func loopbackHost(hostport string) bool {
	host, _, err := net.SplitHostPort(hostport)
	if err != nil {
		host = hostport
	}
	host = strings.Trim(host, "[]")
	if strings.EqualFold(host, "localhost") {
		return true
	}
	ip := net.ParseIP(host)
	return ip != nil && ip.IsLoopback()
}

func writeError(w http.ResponseWriter, status int, kind, msg, hint string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(&apiError{Status: status, Kind: kind, Message: msg, Hint: hint})
}

func (s *server) write(fn func(*service.Service) (*service.Appended, error)) (*writeOutput, error) {
	res, err := locked(s, fn)
	if err != nil {
		return nil, err
	}
	return &writeOutput{Body: toWriteBody(res)}, nil
}

type headCache struct {
	mu   sync.Mutex
	at   time.Time
	head string
	get  func() string
}

func (c *headCache) value() string {
	c.mu.Lock()
	defer c.mu.Unlock()
	if c.get != nil && time.Since(c.at) > headTTL {
		c.head, c.at = c.get(), time.Now()
	}
	return c.head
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
				Commit: s.head.value(), Actor: s.opts.Actor, AllowRun: s.opts.AllowRun,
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
