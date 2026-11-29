package server

import (
	"context"
	"net/http"

	"github.com/danielgtaylor/huma/v2"

	"github.com/tektite-tracker/tektite/internal/event"
	"github.com/tektite-tracker/tektite/internal/service"
	"github.com/tektite-tracker/tektite/parse"
)

const kindForbidden = "forbidden"

type refBody[T any] struct {
	Ref  string `path:"ref"`
	Body T
}

type emptyBody struct {
	_ struct{} `additionalProperties:"true"`
}

type newBody struct {
	_      struct{} `additionalProperties:"true"`
	Kind   string   `json:"kind" minLength:"1"`
	Title  string   `json:"title" minLength:"1"`
	Parent string   `json:"parent,omitempty"`
	Text   *string  `json:"body,omitempty"`
	Set    []string `json:"set,omitempty" doc:"extra frontmatter fields as key=value"`
}

type statusBodyIn struct {
	_        struct{} `additionalProperties:"true"`
	Status   string   `json:"status" minLength:"1"`
	Override string   `json:"override,omitempty" doc:"reason for overriding a gate, humans only"`
	Revision int      `json:"revision,omitempty" minimum:"1"`
}

type linkBody struct {
	_      struct{} `additionalProperties:"true"`
	Rel    string   `json:"rel" minLength:"1"`
	Target string   `json:"target" minLength:"1"`
}

type claimBody struct {
	_        struct{} `additionalProperties:"true"`
	TTL      string   `json:"ttl,omitempty" doc:"lease duration such as 30m"`
	Revision int      `json:"revision,omitempty" minimum:"1"`
}

type releaseBody struct {
	_      struct{} `additionalProperties:"true"`
	Force  bool     `json:"force,omitempty"`
	Reason string   `json:"reason,omitempty"`
}

type reviseBody struct {
	_    struct{} `additionalProperties:"true"`
	Text string   `json:"body" minLength:"1"`
}

type evidenceBody struct {
	_          struct{} `additionalProperties:"true"`
	Claim      string   `json:"claim,omitempty"`
	Text       string   `json:"text,omitempty"`
	Run        string   `json:"run,omitempty" doc:"a command to run and store the output of, needs --allow-run"`
	Command    string   `json:"command,omitempty"`
	ExitCode   *int     `json:"exit_code,omitempty"`
	AllowLarge bool     `json:"allow_large,omitempty"`
}

type closeBody struct {
	_        struct{} `additionalProperties:"true"`
	Block    string   `json:"block" minLength:"1"`
	Evidence string   `json:"evidence" minLength:"1"`
}

type revisedBody struct {
	writeBody
	Number int `json:"number"`
}

func post(id, path, summary string) huma.Operation {
	return huma.Operation{OperationID: id, Method: http.MethodPost, Path: apiPrefix + path, Summary: summary}
}

func (s *server) runForbidden() *apiError {
	return &apiError{Status: http.StatusForbidden, Kind: kindForbidden, Message: "running commands is disabled", Hint: "start the server with `tektite serve --allow-run` to enable it"}
}

func locked[T any](s *server, fn func(*service.Service) (T, error)) (T, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	res, err := fn(s.opts.Service)
	s.forgetChecks()
	if err != nil {
		var zero T
		return zero, toAPIError(err)
	}
	return res, nil
}

func (s *server) registerWrites(api huma.API) {
	huma.Register(api, post("new-node", "/nodes", "Create a node"),
		func(_ context.Context, in *body[newBody]) (*body[*service.Created], error) {
			b := in.Body
			c, err := locked(s, func(svc *service.Service) (*service.Created, error) {
				return svc.Create(service.CreateInput{Kind: b.Kind, Title: b.Title, Parent: b.Parent, Body: b.Text, Sets: b.Set})
			})
			return &body[*service.Created]{Body: c}, err
		})
	huma.Register(api, post("set-status", "/nodes/{ref}/status", "Set the status of a node"),
		func(_ context.Context, in *refBody[statusBodyIn]) (*writeOutput, error) {
			return s.write(func(svc *service.Service) (*service.Appended, error) {
				return svc.SetStatus(service.SetStatusInput{Ref: in.Ref, Status: in.Body.Status, Override: in.Body.Override, Revision: in.Body.Revision, Actor: s.opts.Actor})
			})
		})
	for _, verb := range []string{parse.EventLink, parse.EventUnlink} {
		huma.Register(api, post(verb, "/nodes/{ref}/"+verb, "Record a "+verb+" event"),
			func(_ context.Context, in *refBody[linkBody]) (*writeOutput, error) {
				return s.write(func(svc *service.Service) (*service.Appended, error) {
					return svc.Link(service.LinkInput{Verb: verb, Ref: in.Ref, Rel: in.Body.Rel, Target: in.Body.Target, Actor: s.opts.Actor})
				})
			})
	}
	huma.Register(api, post("claim", "/nodes/{ref}/claim", "Claim a node with an expiring lease"),
		func(_ context.Context, in *refBody[claimBody]) (*writeOutput, error) {
			ttl := event.DefaultTTL
			if in.Body.TTL != "" {
				d, ok := event.ParseTTL(in.Body.TTL)
				if !ok {
					return nil, &apiError{Status: http.StatusBadRequest, Kind: service.KindUsage.String(), Message: "ttl must be a positive duration such as 30m", Hint: "use 30m or 2h"}
				}
				ttl = d
			}
			return s.write(func(svc *service.Service) (*service.Appended, error) {
				return svc.Claim(service.ClaimInput{Ref: in.Ref, Actor: s.opts.Actor, TTL: ttl, Revision: in.Body.Revision})
			})
		})
	huma.Register(api, post("heartbeat", "/nodes/{ref}/heartbeat", "Extend the lease on a node"),
		func(_ context.Context, in *refBody[emptyBody]) (*writeOutput, error) {
			return s.write(func(svc *service.Service) (*service.Appended, error) {
				return svc.Lease(service.LeaseInput{Verb: parse.EventHeartbeat, Ref: in.Ref, Actor: s.opts.Actor})
			})
		})
	huma.Register(api, post("release", "/nodes/{ref}/release", "Release the lease on a node, or force it as a human"),
		func(_ context.Context, in *refBody[releaseBody]) (*writeOutput, error) {
			return s.write(func(svc *service.Service) (*service.Appended, error) {
				return svc.Lease(service.LeaseInput{Verb: parse.EventRelease, Ref: in.Ref, Actor: s.opts.Actor, Force: in.Body.Force, Reason: in.Body.Reason})
			})
		})
	huma.Register(api, post("revise", "/nodes/{ref}/revisions", "Record a new revision of a plan"),
		func(_ context.Context, in *refBody[reviseBody]) (*body[revisedBody], error) {
			r, err := locked(s, func(svc *service.Service) (*service.Revised, error) {
				return svc.Revise(service.ReviseInput{Ref: in.Ref, Body: in.Body.Text, Actor: s.opts.Actor})
			})
			if err != nil {
				return nil, err
			}
			return &body[revisedBody]{Body: revisedBody{writeBody: toWriteBody(r.Appended), Number: r.Number}}, nil
		})
	huma.Register(api, post("attach-evidence", "/nodes/{ref}/evidence", "Attach text, or the output of a command, as evidence"),
		func(_ context.Context, in *refBody[evidenceBody]) (*body[*service.Attached], error) {
			b := in.Body
			if b.Run != "" && !s.opts.AllowRun {
				return nil, s.runForbidden()
			}
			a, err := locked(s, func(svc *service.Service) (*service.Attached, error) {
				return svc.AttachEvidence(service.AttachInput{Ref: in.Ref, Data: []byte(b.Text), Ext: ".txt", Claim: b.Claim, Command: b.Command, ExitCode: b.ExitCode, Actor: s.opts.Actor, AllowLarge: b.AllowLarge, Run: b.Run})
			})
			return &body[*service.Attached]{Body: a}, err
		})
	huma.Register(api, post("rerun", "/nodes/{ref}/rerun", "Run the command of an evidence node again"),
		func(_ context.Context, in *refBody[emptyBody]) (*body[*service.Attached], error) {
			if !s.opts.AllowRun {
				return nil, s.runForbidden()
			}
			a, err := locked(s, func(svc *service.Service) (*service.Attached, error) {
				return svc.Rerun(service.RerunInput{Ref: in.Ref, Actor: s.opts.Actor})
			})
			return &body[*service.Attached]{Body: a}, err
		})
	huma.Register(api, post("close-item", "/nodes/{ref}/close-item", "Close an open item with evidence"),
		func(_ context.Context, in *refBody[closeBody]) (*writeOutput, error) {
			return s.write(func(svc *service.Service) (*service.Appended, error) {
				return svc.CloseItem(service.CloseItemInput{Ref: in.Ref + "#" + in.Body.Block, Evidence: in.Body.Evidence, Actor: s.opts.Actor})
			})
		})
}
