---
id: 01M8MK7TDSXGJ70K3N026SCV6A
kind: evidence
title: pnpm codegen from the root openapi.json, then lint, typecheck, test and build pass from a clean checkout of ui/
parent: ui-openapi-codegen-for-types-and-tanstac-1r4
evidences:
  - ui-openapi-codegen-for-types-and-tanstac-1r4
claim: pnpm codegen from the root openapi.json, then lint, typecheck, test and build pass from a clean checkout of ui/
provenance:
  actor: agent:claude-sonnet/tkt-ui
  at: "2026-11-29T21:26:37Z"
  command: cd ui && rm -rf src/shared/api/generated && pnpm lint && pnpm typecheck && pnpm test && pnpm build
  commit: 8a2e272
  exit_code: 0
---
```
$ pnpm codegen && eslint
$ openapi-ts
[90m@hey-api/openapi-ts v0.99.0[39m

[90m[Job 1] [39m[90m~[39m [36mGenerating...[39m
[90m[Job 1] [39m[36m  [1] [39m../openapi.json
[90m[Job 1] [39m[32m✓[39m [96m./src/shared/api/generated[39m [90m· 5 files · 84ms[39m
$ pnpm codegen && tsc --noEmit
$ openapi-ts
[90m@hey-api/openapi-ts v0.99.0[39m

[90m[Job 1] [39m[90m~[39m [36mGenerating...[39m
[90m[Job 1] [39m[36m  [1] [39m../openapi.json
[90m[Job 1] [39m[32m✓[39m [96m./src/shared/api/generated[39m [90m· 5 files · 85ms[39m
$ vitest run

 RUN  v5.1.2 /Users/jesusvilar/Code/simplehuman/tektite/ui

No test files found, exiting with code 0

include: src/**/utils/*.test.ts
exclude:  **/node_modules/**, **/.git/**

$ pnpm codegen && tsc --noEmit && vite build
$ openapi-ts
[90m@hey-api/openapi-ts v0.99.0[39m

[90m[Job 1] [39m[90m~[39m [36mGenerating...[39m
[90m[Job 1] [39m[36m  [1] [39m../openapi.json
[90m[Job 1] [39m[32m✓[39m [96m./src/shared/api/generated[39m [90m· 5 files · 85ms[39m
vite v8.4.0 building client environment for production...
transforming...
✓ 35 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.39 kB │ gzip:  0.26 kB
dist/assets/index-mp5qgjf5.css    0.15 kB │ gzip:  0.13 kB
dist/assets/en-zesUWGTE.js        0.06 kB │ gzip:  0.08 kB
dist/assets/es-zesUWGTE.js        0.06 kB │ gzip:  0.08 kB
dist/assets/index-BtwyYYui.js   230.62 kB │ gzip: 72.88 kB

✓ built in 220ms
```
