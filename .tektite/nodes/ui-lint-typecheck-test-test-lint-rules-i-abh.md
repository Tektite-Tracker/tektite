---
id: 01M8MKFGK017VN6WNAH8K3QABH
kind: evidence
title: ui lint, typecheck, test, test:lint-rules, i18n:check and build pass; utils tests cover change parsing and invalidation
parent: ui-app-shell-with-tanstack-router-and-qu-w15
evidences:
  - ui-app-shell-with-tanstack-router-and-qu-w15
claim: ui lint, typecheck, test, test:lint-rules, i18n:check and build pass; utils tests cover change parsing and invalidation
provenance:
  actor: agent:claude-sonnet/tkt-ui
  at: "2026-11-29T21:30:49Z"
  command: cd ui && pnpm lint && pnpm typecheck && pnpm test && pnpm test:lint-rules && pnpm i18n:check && pnpm build
  commit: aa4481f
  exit_code: 0
---
```
$ pnpm codegen && eslint
$ openapi-ts && tsr generate
[90m@hey-api/openapi-ts v0.99.0[39m

[90m[Job 1] [39m[90m~[39m [36mGenerating...[39m
[90m[Job 1] [39m[36m  [1] [39m../openapi.json
[90m[Job 1] [39m[32m✓[39m [96m./src/shared/api/generated[39m [90m· 5 files · 87ms[39m
(node:94659) Warning: Accessing non-existent property 'replaceRouteChunk' of module exports inside circular dependency
(Use `node --trace-warnings ...` to show where the warning was created)
$ pnpm codegen && tsc --noEmit
$ openapi-ts && tsr generate
[90m@hey-api/openapi-ts v0.99.0[39m

[90m[Job 1] [39m[90m~[39m [36mGenerating...[39m
[90m[Job 1] [39m[36m  [1] [39m../openapi.json
[90m[Job 1] [39m[32m✓[39m [96m./src/shared/api/generated[39m [90m· 5 files · 151ms[39m
(node:94756) Warning: Accessing non-existent property 'replaceRouteChunk' of module exports inside circular dependency
(Use `node --trace-warnings ...` to show where the warning was created)
$ vitest run

 RUN  v5.1.2 /Users/jesusvilar/Code/simplehuman/tektite/ui


 Test Files  2 passed (2)
      Tests  3 passed (3)
   Start at  22:30:45
   Duration  70ms (import 40%, transform 27%, worker 17%, tests 15%)

$ node scripts/check-lint-rules.mjs
15 lint rule checks passed
$ lingui extract --clean && (git status --porcelain -- src/shared/i18n/locales | grep -q . && echo 'Catalogs are out of date: run pnpm i18n:extract and commit' && exit 1 || exit 0)
[32m✔[39m Done in 348ms
Catalog statistics for src/shared/i18n/locales/{locale}: 
┌─────────────┬─────────────┬─────────┐
│[32m Language    [39m│[32m Total count [39m│[32m Missing [39m│
├─────────────┼─────────────┼─────────┤
│ en (source) │      8      │    -    │
│ es          │      8      │    8    │
└─────────────┴─────────────┴─────────┘

(Use "pnpm run i18n:extract" to update catalogs with new messages.)
(Use "pnpm run compile" to compile catalogs for production. Alternatively, use bundler plugins: https://lingui.dev/ref/cli#compiling-catalogs-in-ci)
$ pnpm codegen && tsc --noEmit && vite build
$ openapi-ts && tsr generate
[90m@hey-api/openapi-ts v0.99.0[39m

[90m[Job 1] [39m[90m~[39m [36mGenerating...[39m
[90m[Job 1] [39m[36m  [1] [39m../openapi.json
[90m[Job 1] [39m[32m✓[39m [96m./src/shared/api/generated[39m [90m· 5 files · 84ms[39m
(node:94957) Warning: Accessing non-existent property 'replaceRouteChunk' of module exports inside circular dependency
(Use `node --trace-warnings ...` to show where the warning was created)
vite v8.4.0 building client environment for production...
transforming...
✓ 194 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.39 kB │ gzip:   0.26 kB
dist/assets/index-BA9aLFrV.css    0.23 kB │ gzip:   0.18 kB
dist/assets/en-C25sWx0c.js        0.41 kB │ gzip:   0.28 kB
dist/assets/es-C25sWx0c.js        0.41 kB │ gzip:   0.28 kB
dist/assets/index-BNlOA4yp.js   350.03 kB │ gzip: 112.88 kB

✓ built in 303ms
```
