---
id: 01M8MKVJ76K5XNFFZTE7QY4RS8
kind: evidence
title: tokens are merged; primitives compile in lint, typecheck and a build that imports all of them
parent: ui-design-tokens-and-react-aria-primitiv-7w4
evidences:
  - ui-design-tokens-and-react-aria-primitiv-7w4
claim: tokens are merged; primitives compile in lint, typecheck and a build that imports all of them
provenance:
  actor: agent:claude-sonnet/tkt-ui
  at: "2026-11-29T21:37:24Z"
  command: cd ui && pnpm lint && pnpm typecheck && pnpm test && pnpm i18n:check && pnpm build
  commit: 8e7d893
  exit_code: 0
---
```
$ pnpm codegen && eslint
$ openapi-ts && tsr generate
[90m@hey-api/openapi-ts v0.99.0[39m

[90m[Job 1] [39m[90m~[39m [36mGenerating...[39m
[90m[Job 1] [39m[36m  [1] [39m../openapi.json
[90m[Job 1] [39m[32m✓[39m [96m./src/shared/api/generated[39m [90m· 5 files · 87ms[39m
(node:3319) Warning: Accessing non-existent property 'replaceRouteChunk' of module exports inside circular dependency
(Use `node --trace-warnings ...` to show where the warning was created)
$ pnpm codegen && tsc --noEmit
$ openapi-ts && tsr generate
[90m@hey-api/openapi-ts v0.99.0[39m

[90m[Job 1] [39m[90m~[39m [36mGenerating...[39m
[90m[Job 1] [39m[36m  [1] [39m../openapi.json
[90m[Job 1] [39m[32m✓[39m [96m./src/shared/api/generated[39m [90m· 5 files · 86ms[39m
(node:3413) Warning: Accessing non-existent property 'replaceRouteChunk' of module exports inside circular dependency
(Use `node --trace-warnings ...` to show where the warning was created)
$ vitest run

 RUN  v5.1.2 /Users/jesusvilar/Code/simplehuman/tektite/ui


 Test Files  2 passed (2)
      Tests  3 passed (3)
   Start at  22:37:20
   Duration  86ms (transform 61%, import 24%, tests 8%, worker 8%)

$ lingui extract --clean && (git status --porcelain -- src/shared/i18n/locales | grep -q . && echo 'Catalogs are out of date: run pnpm i18n:extract and commit' && exit 1 || exit 0)
[32m✔[39m Done in 410ms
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
[90m[Job 1] [39m[32m✓[39m [96m./src/shared/api/generated[39m [90m· 5 files · 87ms[39m
(node:3616) Warning: Accessing non-existent property 'replaceRouteChunk' of module exports inside circular dependency
(Use `node --trace-warnings ...` to show where the warning was created)
vite v8.4.0 building client environment for production...
transforming...
✓ 194 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.39 kB │ gzip:   0.26 kB
dist/assets/index-CtoClRUy.css    2.83 kB │ gzip:   0.93 kB
dist/assets/en-C25sWx0c.js        0.41 kB │ gzip:   0.28 kB
dist/assets/es-C25sWx0c.js        0.41 kB │ gzip:   0.28 kB
dist/assets/index-BVnCtSNE.js   350.03 kB │ gzip: 112.88 kB

✓ built in 326ms
```
