package main

import (
	"io"
	"net/http"
	"os"
	"testing"
)

func TestCLI_ServeOpenAPI(t *testing.T) {
	t.Run("The OpenAPI document", func(t *testing.T) {
		s := newSandbox(t)
		live := s.serve(s.root, "--addr", "127.0.0.1:0", "--actor", "human:ana")
		defer live.stop()
		res, err := http.Get(live.base + "/openapi.json")
		if err != nil {
			t.Fatal(err)
		}
		defer func() { _ = res.Body.Close() }()
		served, err := io.ReadAll(res.Body)
		if err != nil {
			t.Fatal(err)
		}
		committed, err := os.ReadFile("../../openapi.json")
		if err != nil {
			t.Fatal(err)
		}
		if string(served) != string(committed) {
			t.Error("openapi.json differs from what tektite serve emits: run `make openapi` and commit it")
		}
	})
}
