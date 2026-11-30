.PHONY: lint test build docs docs-check openapi openapi-check e2e release-check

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

openapi:
	scripts/openapi.sh openapi.json dev

openapi-check:
	$(MAKE) openapi
	git diff --exit-code -- openapi.json
	@git ls-files --error-unmatch openapi.json >/dev/null || (echo "openapi.json is not committed: run make openapi and commit it"; exit 1)

e2e:
	cd ui && pnpm install --frozen-lockfile && pnpm exec playwright install chromium && pnpm e2e

release-check:
	scripts/next-version_test.sh
