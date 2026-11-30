---
id: 01M8MQDX8N4XTZSPFF8N90SE20
kind: ticket
title: 'UI: end-to-end test harness with Playwright'
parent: ui-repo-foundation-and-architecture-yj3
---
Add end-to-end tests with Playwright, driven against a real `tektite serve` on a throwaway fixture repo, so the whole stack (binary, API, UI) is exercised.

Scope: Playwright in ui/ (own `pnpm e2e` script, separate from Vitest, which stays utils-only); a global setup that builds or reuses bin/tektite, creates a temp repo from a small fixture (specs, a plan awaiting approval, tickets in several statuses, a gap, evidence, a live lease), starts `tektite serve --actor human:e2e --cors-origin` on a free port, and starts the Vite dev server pointing at it; teardown stops both. Chromium only. A `make e2e` target and a CI job (cached browsers, traces and screenshots uploaded on failure). A smoke test for the shell: connects, sidebar navigates, command palette opens. Document the rule in ui/AGENTS.md: each screen ticket adds 1 or 2 e2e tests for its most important scenarios, named after the spec scenario title, and not more. Do not use claude-in-chrome or any live browser tooling; Playwright runs headless.
