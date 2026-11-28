.PHONY: lint test build docs docs-check

bin/custom-gcl: .custom-gcl.yml $(wildcard tools/commentlint/*.go)
	golangci-lint custom

lint: bin/custom-gcl
	./bin/custom-gcl run ./...

test:
	go test ./...

build:
	go build -o bin/tektite ./cmd/tektite
	ln -sf tektite bin/tk

docs:
	go test ./cmd/tektite -run TestDocsCLIReference -update-docs

docs-check:
	$(MAKE) docs
	git diff --exit-code -- docs/cli
	@test -z "$$(git ls-files --others --exclude-standard docs/cli)" || (echo "docs/cli has untracked pages: run make docs and commit them"; exit 1)
