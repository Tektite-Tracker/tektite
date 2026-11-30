---
id: 01M8MM7C5MK132YXBYZJBX0E98
kind: evidence
title: ui lint, typecheck, test, i18n:check and build pass with the frame wired into the root route
parent: ui-page-layout-shell-h0p
evidences:
  - ui-page-layout-shell-h0p
claim: ui lint, typecheck, test, i18n:check and build pass with the frame wired into the root route
provenance:
  actor: agent:claude-sonnet/tkt-ui
  at: "2026-11-29T21:43:51Z"
  command: cd ui && pnpm lint && pnpm typecheck && pnpm test && pnpm i18n:check && pnpm build
  commit: 633e18d
  exit_code: 0
---
```
$ pnpm codegen && eslint
$ openapi-ts && tsr generate
[90m@hey-api/openapi-ts v0.99.0[39m

[90m[Job 1] [39m[90m~[39m [36mGenerating...[39m
[90m[Job 1] [39m[36m  [1] [39m../openapi.json
[90m[Job 1] [39m[32m✓[39m [96m./src/shared/api/generated[39m [90m· 5 files · 84ms[39m
(node:11471) Warning: Accessing non-existent property 'replaceRouteChunk' of module exports inside circular dependency
(Use `node --trace-warnings ...` to show where the warning was created)
$ pnpm codegen && tsc --noEmit
$ openapi-ts && tsr generate
[90m@hey-api/openapi-ts v0.99.0[39m

[90m[Job 1] [39m[90m~[39m [36mGenerating...[39m
[90m[Job 1] [39m[36m  [1] [39m../openapi.json
[90m[Job 1] [39m[32m✓[39m [96m./src/shared/api/generated[39m [90m· 5 files · 86ms[39m
(node:11566) Warning: Accessing non-existent property 'replaceRouteChunk' of module exports inside circular dependency
(Use `node --trace-warnings ...` to show where the warning was created)
$ vitest run

 RUN  v5.1.2 /Users/jesusvilar/Code/simplehuman/tektite/ui


 Test Files  2 passed (2)
      Tests  3 passed (3)
   Start at  22:43:48
   Duration  70ms (import 41%, transform 28%, worker 16%, tests 14%, environment 1%)

$ lingui extract --clean && (git status --porcelain -- src/shared/i18n/locales | grep -q . && echo 'Catalogs are out of date: run pnpm i18n:extract and commit' && exit 1 || exit 0)
[32m✔[39m Done in 324ms
Catalog statistics for src/shared/i18n/locales/{locale}: 
┌─────────────┬─────────────┬─────────┐
│[32m Language    [39m│[32m Total count [39m│[32m Missing [39m│
├─────────────┼─────────────┼─────────┤
│ en (source) │     10      │    -    │
│ es          │     10      │   10    │
└─────────────┴─────────────┴─────────┘

(Use "pnpm run i18n:extract" to update catalogs with new messages.)
(Use "pnpm run compile" to compile catalogs for production. Alternatively, use bundler plugins: https://lingui.dev/ref/cli#compiling-catalogs-in-ci)
$ pnpm codegen && tsc --noEmit && vite build
$ openapi-ts && tsr generate
[90m@hey-api/openapi-ts v0.99.0[39m

[90m[Job 1] [39m[90m~[39m [36mGenerating...[39m
[90m[Job 1] [39m[36m  [1] [39m../openapi.json
[90m[Job 1] [39m[32m✓[39m [96m./src/shared/api/generated[39m [90m· 5 files · 83ms[39m
(node:11751) Warning: Accessing non-existent property 'replaceRouteChunk' of module exports inside circular dependency
(Use `node --trace-warnings ...` to show where the warning was created)
vite v8.4.0 building client environment for production...
transforming...
✓ 1512 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.39 kB │ gzip:   0.26 kB
dist/assets/index-QHZECig9.css    6.04 kB │ gzip:   1.76 kB
dist/assets/en-Bp-xTwh0.js        0.45 kB │ gzip:   0.30 kB
dist/assets/es-Bp-xTwh0.js        0.45 kB │ gzip:   0.30 kB
dist/assets/index-1q4yRfdb.js   387.84 kB │ gzip: 125.17 kB

✓ built in 366ms
```
