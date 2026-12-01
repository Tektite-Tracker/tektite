# tektite UI

The local web UI for tektite: Vite, React 19, TypeScript and SCSS modules. It talks to `tektite serve` over HTTP and depends only on the committed `openapi.json`. It is not embedded in the Go binary.

## Run it

1. Build the binary from the repo root: `make build`.
2. In the repo you want to look at, start the API with the UI origin allowed: `tektite serve --cors-origin http://localhost:5173`. Add `--allow-run` to enable rerunning evidence.
3. In `ui/`: `pnpm install`, then `pnpm dev`, and open http://localhost:5173. `pnpm dev` builds `bin/tektite`, seeds a throwaway git repository with sample specs, plans, tickets, gaps and evidence, serves it as `human:dev` and starts Vite; stopping it deletes the repository. Set `TKT_DEV_API_PORT` or `TKT_DEV_UI_PORT` if 7878 or 5173 are taken. Use `pnpm dev:ui` to run only Vite against a server you started yourself.

The API URL defaults to `http://127.0.0.1:7878`; set `VITE_API_URL` to point elsewhere.

## Checks

Run these before pushing: `pnpm format`, `pnpm lint`, `pnpm lint:styles`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm e2e`. `pnpm e2e` builds `bin/tektite`, creates a throwaway repo, starts the server and Vite, and runs Playwright in headless Chromium.

## Try it with Docker

Run `docker compose up --build` at the repo root and open http://localhost:5173. It serves a seeded throwaway repository (a made-up farm app called Harvest, with three weeks of history) as `human:demo`, with no Go or Node install. It is a demo only: `serve` records every write as one actor.

For development, `pnpm dev:compose` runs the same seed with Vite hot reload on the UI and a rebuild of the Go binary on every Go change.

## After an API change

Run `make openapi` at the repo root, commit `openapi.json`, then `pnpm codegen` in `ui/`. Generated code in `src/shared/api/generated/` and `src/routeTree.gen.ts` is gitignored and never edited by hand.

## Locales

Write strings with the Lingui macros, run `pnpm i18n:extract`, fill in `src/shared/i18n/locales/es.po` and commit both catalogs. CI runs `pnpm i18n:check`.

## Layout

`src/routes` composes `src/domains/<name>`, which compose `src/shared`. Imports only go down, and `domains` hold `components/`, `hooks/` and `utils/`. `src/shared` also has `api/`, `i18n/` and `styles/`.

## Rules

The tooling enforces the layers, flat utils folders, no early returns, no kind discriminators, tokens-only styles and Lingui in JSX. The full rules are in [AGENTS.md](AGENTS.md).
