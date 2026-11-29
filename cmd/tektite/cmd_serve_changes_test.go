package main

import (
	"net/http"
	"testing"
)

func TestCLI_ServeChanges(t *testing.T) {
	t.Run("Shutting down", func(t *testing.T) {
		s := readsSandbox(t)
		live := s.serve(s.root, "--addr", "127.0.0.1:0", "--actor", "human:ana")
		res, err := http.Get(live.base + "/api/v1/changes")
		if err != nil {
			t.Fatal(err)
		}
		defer func() { _ = res.Body.Close() }()
		if code := live.stop(); code != 0 {
			t.Errorf("exit code = %d, stderr %s", code, live.err.String())
		}
	})
}
