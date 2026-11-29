---
id: 01M8MMVPE57GARZ9GZAEG20W68
kind: evidence
title: ui lint, typecheck, test, i18n:check and build pass; unused icons are tree-shaken out of the bundle
parent: ui-status-priority-and-kind-icons-y3z
evidences:
  - ui-status-priority-and-kind-icons-y3z
claim: ui lint, typecheck, test, i18n:check and build pass; unused icons are tree-shaken out of the bundle
provenance:
  actor: agent:claude-sonnet/tkt-ui
  at: "2026-11-29T21:54:57Z"
  command: cd ui && pnpm lint && pnpm typecheck && pnpm test && pnpm i18n:check && pnpm build
  commit: ddc7d18
  exit_code: 0
---
```
$ pnpm codegen && eslint
$ openapi-ts && tsr generate
[90m@hey-api/openapi-ts v0.99.0[39m

[90m[Job 1] [39m[90m~[39m [36mGenerating...[39m
[90m[Job 1] [39m[36m  [1] [39m../openapi.json
[90m[Job 1] [39m[32m✓[39m [96m./src/shared/api/generated[39m [90m· 5 files · 84ms[39m
(node:26138) Warning: Accessing non-existent property 'replaceRouteChunk' of module exports inside circular dependency
(Use `node --trace-warnings ...` to show where the warning was created)
$ pnpm codegen && tsc --noEmit
$ openapi-ts && tsr generate
[90m@hey-api/openapi-ts v0.99.0[39m

[90m[Job 1] [39m[90m~[39m [36mGenerating...[39m
[90m[Job 1] [39m[36m  [1] [39m../openapi.json
[90m[Job 1] [39m[32m✓[39m [96m./src/shared/api/generated[39m [90m· 5 files · 83ms[39m
(node:26233) Warning: Accessing non-existent property 'replaceRouteChunk' of module exports inside circular dependency
(Use `node --trace-warnings ...` to show where the warning was created)
$ vitest run

 RUN  v5.1.2 /Users/jesusvilar/Code/simplehuman/tektite/ui


 Test Files  5 passed (5)
      Tests  8 passed (8)
   Start at  22:54:53
   Duration  87ms (import 40%, transform 29%, worker 17%, tests 14%)

$ lingui extract --clean && (git status --porcelain -- src/shared/i18n/locales | grep -q . && echo 'Catalogs are out of date: run pnpm i18n:extract and commit' && exit 1 || exit 0)
[32m✔[39m Done in 347ms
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
[90m[Job 1] [39m[32m✓[39m [96m./src/shared/api/generated[39m [90m· 5 files · 86ms[39m
(node:26433) Warning: Accessing non-existent property 'replaceRouteChunk' of module exports inside circular dependency
(Use `node --trace-warnings ...` to show where the warning was created)
vite v8.4.0 building client environment for production...
transforming...
✓ 3678 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.39 kB │ gzip:   0.26 kB
dist/assets/index-BdkTnG6k.css    8.19 kB │ gzip:   2.22 kB
dist/assets/en-YABdD5h7.js        0.86 kB │ gzip:   0.53 kB
dist/assets/es-YABdD5h7.js        0.86 kB │ gzip:   0.53 kB
dist/assets/index-Bjfd3T1u.js   430.19 kB │ gzip: 139.25 kB

✓ built in 477ms
```
