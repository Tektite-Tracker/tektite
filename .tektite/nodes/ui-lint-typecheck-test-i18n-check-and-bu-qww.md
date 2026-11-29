---
id: 01M8MMFC841P3TN8YJTT7DSQWW
kind: evidence
title: ui lint, typecheck, test, i18n:check and build pass; util tests cover the inbox count and breadcrumb chain
parent: ui-navigation-map-sidebar-and-breadcrumb-q15
evidences:
  - ui-navigation-map-sidebar-and-breadcrumb-q15
claim: ui lint, typecheck, test, i18n:check and build pass; util tests cover the inbox count and breadcrumb chain
provenance:
  actor: agent:claude-sonnet/tkt-ui
  at: "2026-11-29T21:48:13Z"
  command: cd ui && pnpm lint && pnpm typecheck && pnpm test && pnpm i18n:check && pnpm build
  commit: 3f7dfd8
  exit_code: 0
---
```
$ pnpm codegen && eslint
$ openapi-ts && tsr generate
[90m@hey-api/openapi-ts v0.99.0[39m

[90m[Job 1] [39m[90m~[39m [36mGenerating...[39m
[90m[Job 1] [39m[36m  [1] [39m../openapi.json
[90m[Job 1] [39m[32m✓[39m [96m./src/shared/api/generated[39m [90m· 5 files · 88ms[39m
(node:17199) Warning: Accessing non-existent property 'replaceRouteChunk' of module exports inside circular dependency
(Use `node --trace-warnings ...` to show where the warning was created)
$ pnpm codegen && tsc --noEmit
$ openapi-ts && tsr generate
[90m@hey-api/openapi-ts v0.99.0[39m

[90m[Job 1] [39m[90m~[39m [36mGenerating...[39m
[90m[Job 1] [39m[36m  [1] [39m../openapi.json
[90m[Job 1] [39m[32m✓[39m [96m./src/shared/api/generated[39m [90m· 5 files · 85ms[39m
(node:17308) Warning: Accessing non-existent property 'replaceRouteChunk' of module exports inside circular dependency
(Use `node --trace-warnings ...` to show where the warning was created)
$ vitest run

 RUN  v5.1.2 /Users/jesusvilar/Code/simplehuman/tektite/ui


 Test Files  4 passed (4)
      Tests  6 passed (6)
   Start at  22:48:09
   Duration  83ms (import 44%, transform 27%, worker 15%, tests 13%)

$ lingui extract --clean && (git status --porcelain -- src/shared/i18n/locales | grep -q . && echo 'Catalogs are out of date: run pnpm i18n:extract and commit' && exit 1 || exit 0)
[32m✔[39m Done in 338ms
Catalog statistics for src/shared/i18n/locales/{locale}: 
┌─────────────┬─────────────┬─────────┐
│[32m Language    [39m│[32m Total count [39m│[32m Missing [39m│
├─────────────┼─────────────┼─────────┤
│ en (source) │     27      │    -    │
│ es          │     27      │   27    │
└─────────────┴─────────────┴─────────┘

(Use "pnpm run i18n:extract" to update catalogs with new messages.)
(Use "pnpm run compile" to compile catalogs for production. Alternatively, use bundler plugins: https://lingui.dev/ref/cli#compiling-catalogs-in-ci)
$ pnpm codegen && tsc --noEmit && vite build
$ openapi-ts && tsr generate
[90m@hey-api/openapi-ts v0.99.0[39m

[90m[Job 1] [39m[90m~[39m [36mGenerating...[39m
[90m[Job 1] [39m[36m  [1] [39m../openapi.json
[90m[Job 1] [39m[32m✓[39m [96m./src/shared/api/generated[39m [90m· 5 files · 84ms[39m
(node:17493) Warning: Accessing non-existent property 'replaceRouteChunk' of module exports inside circular dependency
(Use `node --trace-warnings ...` to show where the warning was created)
vite v8.4.0 building client environment for production...
transforming...
✓ 1537 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.39 kB │ gzip:   0.26 kB
dist/assets/index-CDX3SRpL.css    8.09 kB │ gzip:   2.19 kB
dist/assets/en-YABdD5h7.js        0.86 kB │ gzip:   0.53 kB
dist/assets/es-YABdD5h7.js        0.86 kB │ gzip:   0.53 kB
dist/assets/index-BGG-Soyf.js   418.82 kB │ gzip: 134.92 kB

✓ built in 445ms
```
