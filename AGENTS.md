# AGENTS.md

Guide for anyone, human or agent, changing this repo. See README.md for what tektite is.

## Layout

- `parse/`: public package. Pure functions from bytes to nodes, events and diagnostics. No I/O.
- `internal/node`, `internal/event`, `internal/store`, `internal/check`: node model, event folding, on-disk store, policy checks. I/O belongs here, never in `parse`.
- `internal/view`: read models (`show`, `ls`, `next`) shared by the CLI and later by the MCP server and UI. `cmd/tektite` only parses flags and prints; put logic a second front end would need in `internal/`.
- `internal/service`: the write side (`set-status`, `claim`, `approve`, `revise`, `attach-evidence`, `new`, `link`, `note`). Typed inputs and results, structured `parse.Diagnostic` warnings, `*service.Error` with a kind that the CLI maps to an exit code. Shared by the CLI and the MCP server.
- `internal/mcp`: the MCP server (`tektite mcp`), a dependency-free JSON-RPC 2.0 server over stdio. Each tool calls `internal/service`, never the CLI. Running commands is off unless `--allow-run` is passed.
- `internal/server`: the HTTP API (`tektite serve`), huma on stdlib `net/http`. The server holds one actor, set at startup, and no request can change it. Writes call `internal/service` under a mutex. Errors use the `{kind, message, hint}` body.
- `cmd/tektite`: the CLI entry point.
- `spec/`: Gherkin feature files, the source of truth for behaviour.
- `testdata/`: golden fixtures.
- `ui/`: the web UI, a self-contained pnpm package (Vite, React 19, TypeScript, SCSS modules). It depends only on the committed `openapi.json`, is never embedded in the Go binary and nothing in Go imports it.
- `tools/commentlint`: the golangci-lint plugin that enforces the comment policy.

## Commands

- `make lint`: builds the custom golangci-lint binary and runs it.
- `make test`: `go test ./...`.
- `make build`: builds `bin/tektite`.
- `scripts/spec-coverage.sh`: lists spec scenarios that no test names.
- In `ui/`: `pnpm install`, `pnpm dev`, `pnpm lint`, `pnpm lint:styles`, `pnpm typecheck`, `pnpm test` and `pnpm build`. Run them before pushing UI changes. Layering and utils rules are in `ui/AGENTS.md`.

Run lint, test and build before pushing.

## Conventions

- Use `[]T{}` (not `var x []T`) for values serialised to JSON so they encode as `[]`, not `null`. Name statuses, event types and node kinds through the constants in `event` and `parse`, not string literals.

## Tests

Go tests plus golden files under `testdata/`. Every test names the spec scenario it covers by using the scenario title as the `t.Run` name, which is what the coverage script greps for. Add or change the scenario in `spec/` first when behaviour changes.

## Comments

Only three kinds are allowed: tool directives, comments starting with `why:` that explain a non-obvious decision, and docblocks that start with the declared name on exported declarations in public packages (`parse`). Docblocks are rejected in `internal/`, in tests and on unexported names. Everything else is rejected by commentlint.

## Commits and PRs

- One branch and PR per piece of work, branched from an up-to-date `main`, named `{type}/{short_desc}` in lowercase, e.g. `feat/node-event-fold`.
- Commits are a single Conventional Commit line (`feat:`, `fix:`, `chore:`, `docs:`), no body, no attribution trailers.
- The PR title is a single Conventional Commit line, lowercase type, imperative, under 72 characters. It becomes the squash-merge commit and the generated changelog entry, so write it for a user reading release notes.
- PR descriptions are a one-line tl;dr and one or two short paragraphs, no attribution. Say what was verified (spec scenario names, or real data when used), call out any behaviour change, and name the base branch when the PR is stacked on another.
- The commit type picks the release version on merge to `main` (`feat` minor, `fix` patch, `!` or `BREAKING CHANGE` major, held below 1.0). Use `feat` and `fix` only for user-visible changes; everything else is `refactor`, `perf`, `docs`, `test`, `ci` or `chore`, and none of those release.
- Changes that only touch `ui/` use the `ui` scope: `feat(ui):`, `fix(ui):` or `chore(ui):`. `scripts/next-version.sh` ignores ui-scoped commits (even with `!`), so they never cut a release of the Go binary, and `.goreleaser.yaml` leaves them out of the release notes. `make release-check` tests that rule. A change that touches both Go and `ui/` uses the Go scope.
- Run the checks before pushing so a lint failure never needs a fix-up commit. Wait for CI to pass (`gh pr checks --watch`) before any merge. PRs against `feat/web-ui` are merged by their author once CI is green when they are under 200 hand-written lines (lockfiles, generated files and evidence nodes do not count); larger ones are reviewed and fixed by the author first, then merged. PRs against `main` are merged by a human.
