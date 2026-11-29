---
id: 01M8M24W71XQ1N9RY22FQHNM87
kind: spec
title: Web UI
parent: roadmap-grv
---
### Goal

A web UI for tektite, under `ui/` in this repo, that consumes tektite over a versioned HTTP API. The UI is a review cockpit for the human: inbox of approvals and reviews, work lists, plan diff and approve, evidence, gaps, agents and health. It must be hostable later and connectable to any repo, so the UI never reads `.tektite/` directly.

### Decisions

- The UI lives in this repo under `ui/`, as a self-contained package with its own `package.json`. It is never embedded in the Go binary and depends only on the generated `openapi.json`. Tektite exposes the API, the UI consumes it. Keep the seam hard so the UI can move to its own repo later without rewrites.
- API: `tektite serve`, built with huma on stdlib `net/http`, calling `internal/view` and `internal/service` so gates and actor rules stay in one place. The OpenAPI document is published with each release.
- UI: TypeScript (latest), React 19, Vite, TanStack Router and Query, SCSS modules, React Aria Components, Lingui, ESLint, Vitest for utils only.
- Codegen: Hey API (`@hey-api/openapi-ts`) generates types, the client and TanStack Query hooks from a committed `openapi.json` snapshot via `pnpm codegen`. Generated code is gitignored.
- Routing: file-based TanStack Router. Route files stay thin and only compose domains.
- Locales: `en` and `es`.
- API actor: for now the server takes a single `--actor` flag and the UI displays it. Identity handling (committer email, per-clone config, guards against agents inheriting a human actor) is deferred and not part of this plan.
- Release: UI commits use a scope or type that does not release the Go binary (see the release ticket). Hosted mode is deferred.
- No Tailwind and no Tailwind-dependent components. No Radix.
- Live updates over server-sent events. No client-side sync engine.

### Screens

Inbox, My work, Work list, Board, Specs, Spec and plan detail, Node detail, Plan diff and approve, Evidence, Gaps, Agents, Health, Activity, Policy, Command palette, Views, Connect repo. Out of scope: time-planning views (cycles, roadmap, initiatives) and a separate triage queue, which the inbox covers. Graph is a later release.

### Architecture brief for the executor

Read this before touching the UI repo. It is the most important part of the setup.

**Layers.** `src/shared/` is domain-agnostic. `src/domains/<name>/` holds one tektite concept each (nodes, work, specs, plans, evidence, gaps, agents, health, inbox, activity). `src/routes/` composes domains into screens. Imports go one way: `routes` -> `domains` -> `shared`. `shared` never imports a domain and domains never import each other. ESLint enforces this.

**Domain shape.** `domains/<name>/{components,hooks,utils}/`. Generated API code lives under `src/shared/api/` and is never edited by hand.

**Utils are grouped by kind, not by function.** Each `utils/` folder holds the same fixed set of files, and only these:

- `predicates.ts`: functions that return a boolean (`isBlocked`).
- `filters.ts`: list in, smaller list out (`byStatus`).
- `selectors.ts`: pick or derive a value from data (`selectOwner`).
- `transforms.ts`: map one shape to another (`toRow`).
- `comparators.ts`: ordering functions for sorting (`byPriority`).
- `groupers.ts`: list in, record of lists out (`groupByStatus`).
- `formatters.ts`: value to display string, using Lingui.
- `parsers.ts`: string to value (`parseRef`, query params).

Do not create a new util file per feature. Adding a ninth kind is a deliberate decision, discussed first. Because `shared/utils/` has the same file names as every domain, promoting a function to shared is a move between two files of the same name.

**Code style.** Pure functions with few arguments, no mutation, no loops with side effects, plain TypeScript with no FP library. Single return unless clarity demands otherwise. Minimal DOM: no wrapper elements added only for styling. Markup is written blind to presentation, class names say what a thing is, never how it looks, and all presentation lives in `.module.scss`. Mobile first, one structure per page. Tests exist for utils only, one `*.test.ts` beside each util file. No component or page tests unless asked.

**Reference repos.** `~/Code/holyground/site/website` (AGENTS.md: structure vs presentation, functional style, slicing rules) and `~/Code/north/kettal/kettal-workplace` (Lingui config, Vitest setup). Both keep one flat util file per feature, which this repo deliberately avoids.

**Gherkin is the definition and the reference.** UI behaviour is specified in `spec/ui/*.feature`, one file per screen plus `shell.feature`, written before the code and changed first when behaviour changes. There is no coverage script for the UI. Scenarios are the acceptance reference for the implementer and the reviewer, and a Vitest test for a util may use the scenario title as its name, by convention only. Every ticket for a screen or shell piece names the scenarios it implements.

**Process.** Slice work, one agreed slice at a time. Reuse before inventing, and ask before adding a shared primitive.
