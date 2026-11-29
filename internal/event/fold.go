package event

import (
	"cmp"
	"fmt"
	"slices"
	"strings"

	"github.com/tektite-tracker/tektite/parse"
)

const (
	StatusOpen    = "open"
	StatusActive  = "active"
	StatusBlocked = "blocked"
	StatusReview  = "review"
	StatusDone    = "done"
	StatusDropped = "dropped"
	UnknownActor  = "unknown"
)

var Lifecycle = []string{StatusOpen, StatusActive, StatusBlocked, StatusReview, StatusDone, StatusDropped}

func Closed(status string) bool {
	return status == StatusDone || status == StatusDropped
}

func rejectField(st *State, entry *Entry, code, field, message string) {
	entry.Applied = false
	st.Diagnostics = append(st.Diagnostics, parse.Diagnostic{Code: code, Severity: parse.SeverityWarning, Message: message, Field: field})
}

type Entry struct {
	Event    *parse.Event `json:"event"`
	Actor    string       `json:"actor"`
	Applied  bool         `json:"applied"`
	Override string       `json:"override,omitempty"`
	Forced   bool         `json:"forced,omitempty"`
	Reason   string       `json:"reason,omitempty"`
	Released string       `json:"released,omitempty"`
}

type State struct {
	Status       string             `json:"status"`
	Lease        *Lease             `json:"lease"`
	LinkOps      []LinkOp           `json:"link_ops"`
	Revisions    []Revision         `json:"revisions"`
	Revision     int                `json:"revision"`
	Approvals    []Approval         `json:"approvals"`
	Body         string             `json:"body"`
	BuiltAgainst *int               `json:"built_against"`
	History      []Entry            `json:"history"`
	Diagnostics  []parse.Diagnostic `json:"diagnostics"`
}

type Options struct {
	DefaultActor string
}

type handler func(st *State, e *parse.Event, entry *Entry)

var handlers = map[string]handler{
	parse.EventSetStatus: applySetStatus,
	parse.EventNote:      func(*State, *parse.Event, *Entry) {},
	parse.EventRevision:  applyRevision,
	parse.EventAttach:    func(*State, *parse.Event, *Entry) {},
	parse.EventApprove:   applyApprove,
	parse.EventClaim:     applyClaim,
	parse.EventHeartbeat: applyHeartbeat,
	parse.EventRelease:   applyRelease,
	parse.EventLink:      func(st *State, e *parse.Event, _ *Entry) { applyLink(st, e, true) },
	parse.EventUnlink:    func(st *State, e *parse.Event, _ *Entry) { applyLink(st, e, false) },
}

func Order(events []*parse.Event) []*parse.Event {
	out := make([]*parse.Event, 0, len(events))
	for _, e := range events {
		if e != nil {
			out = append(out, e)
		}
	}
	keys := make(map[*parse.Event]string, len(out))
	for _, e := range out {
		keys[e] = fmt.Sprintf("%#v", *e)
	}
	slices.SortStableFunc(out, func(a, b *parse.Event) int {
		return cmp.Or(a.At.Compare(b.At), cmp.Compare(strings.ToUpper(a.ID), strings.ToUpper(b.ID)), cmp.Compare(keys[a], keys[b]))
	})
	return out
}

func Fold(events []*parse.Event, opts Options) State {
	if opts.DefaultActor == "" {
		opts.DefaultActor = UnknownActor
	}
	st := State{Status: StatusOpen, LinkOps: []LinkOp{}, Revisions: []Revision{}, Approvals: []Approval{}, History: []Entry{}, Diagnostics: []parse.Diagnostic{}}
	seen := map[string]bool{}
	warned := map[string]bool{}
	var prev *Entry
	for _, e := range Order(events) {
		key := strings.ToUpper(e.ID)
		if seen[key] && !warned[key] {
			warned[key] = true
			st.Diagnostics = append(st.Diagnostics, parse.Diagnostic{
				Code:     parse.CodeDuplicateEventID,
				Severity: parse.SeverityWarning,
				Message:  fmt.Sprintf("event id %q is used by more than one event, all are kept", e.ID),
			})
		}
		seen[key] = true
		if !e.Valid {
			st.Diagnostics = append(st.Diagnostics, note(parse.CodeEventSkipped, fmt.Sprintf("event %q is invalid and skipped", e.ID)))
			continue
		}
		entry := Entry{Event: e, Actor: e.Actor}
		if entry.Actor == "" {
			entry.Actor = opts.DefaultActor
		}
		if h, ok := handlers[e.Type]; ok {
			entry.Applied = true
			h(&st, e, &entry)
			if entry.Applied && (e.Type == parse.EventClaim || e.Type == parse.EventSetStatus) {
				if n, ok := revisionNumber(e.Fields["revision"]); ok {
					st.BuiltAgainst = &n
				}
			}
			if e.Type == parse.EventSetStatus {
				if prev != nil && prev.Event.At.Equal(e.At) && prev.Actor != entry.Actor {
					st.Diagnostics = append(st.Diagnostics, note(parse.CodeConcurrentStatus,
						fmt.Sprintf("events %q and %q change the status at the same time from different actors, %q wins", prev.Event.ID, e.ID, e.ID)))
				}
				cur := entry
				prev = &cur
			}
		}
		st.History = append(st.History, entry)
	}
	return st
}

func applySetStatus(st *State, e *parse.Event, entry *Entry) {
	status := e.String("status")
	if lower := strings.ToLower(status); !KnownStatus(status) && KnownStatus(lower) {
		st.Diagnostics = append(st.Diagnostics, parse.Diagnostic{
			Code:     parse.CodeUnknownStatus,
			Severity: parse.SeverityWarning,
			Message:  fmt.Sprintf("event %q sets status %q, which differs in case from the shared status %q", e.ID, status, lower),
			Field:    "status",
		})
	} else if !KnownStatus(status) {
		st.Diagnostics = append(st.Diagnostics, parse.Diagnostic{
			Code:     parse.CodeUnknownStatus,
			Severity: parse.SeverityWarning,
			Message:  fmt.Sprintf("event %q sets unknown status %q", e.ID, status),
			Field:    "status",
		})
	}
	st.Status = status
	if v, ok := e.Fields["override"]; ok && v != nil && v != "" {
		entry.Override = fmt.Sprint(v)
	}
}

func note(code, msg string) parse.Diagnostic {
	return parse.Diagnostic{Code: code, Severity: parse.SeverityNote, Message: msg}
}
