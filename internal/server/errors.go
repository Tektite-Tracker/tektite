package server

import (
	"net/http"

	"github.com/danielgtaylor/huma/v2"

	"github.com/tektite-tracker/tektite/internal/policy"
	"github.com/tektite-tracker/tektite/internal/service"
)

var kindStatus = map[service.Kind]int{
	service.KindUsage:    http.StatusBadRequest,
	service.KindNotFound: http.StatusNotFound,
	service.KindConflict: http.StatusConflict,
	service.KindPolicy:   http.StatusUnprocessableEntity,
}

type apiError struct {
	Status  int             `json:"-"`
	Kind    string          `json:"kind"`
	Message string          `json:"message"`
	Hint    string          `json:"hint"`
	Gates   []policy.Result `json:"gates,omitempty"`
}

func init() {
	huma.NewError = newError
}

func (e *apiError) Error() string  { return e.Message }
func (e *apiError) GetStatus() int { return e.Status }

func toAPIError(err error) *apiError {
	se := service.Classify(err)
	status, ok := kindStatus[se.Kind]
	if !ok {
		status = http.StatusInternalServerError
	}
	return &apiError{Status: status, Kind: se.Kind.String(), Message: se.Msg, Hint: se.Hint, Gates: se.Gates}
}

func newError(status int, msg string, errs ...error) huma.StatusError {
	kind := "usage"
	switch {
	case status == http.StatusNotFound:
		kind = service.KindNotFound.String()
	case status == http.StatusConflict:
		kind = service.KindConflict.String()
	case status >= http.StatusInternalServerError:
		kind = service.KindInternal.String()
	}
	if status == http.StatusUnprocessableEntity {
		status = http.StatusBadRequest
	}
	for _, e := range errs {
		if e != nil {
			msg += ": " + e.Error()
		}
	}
	return &apiError{Status: status, Kind: kind, Message: msg}
}
