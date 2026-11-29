---
id: 01M8MJRJNG7ZZ7E6YSB41DPNXH
kind: evidence
title: pnpm test passes with no utils tests yet, alongside lint, typecheck and build
parent: ui-vitest-for-utils-only-x6q
evidences:
  - ui-vitest-for-utils-only-x6q
claim: pnpm test passes with no utils tests yet, alongside lint, typecheck and build
provenance:
  actor: agent:claude-sonnet/tkt-ui
  at: "2026-11-29T21:18:18Z"
  command: cd ui && pnpm test && pnpm lint && pnpm typecheck && pnpm build
  commit: 42b6aae
  dirty: true
  exit_code: 0
---
```
$ vitest run

 RUN  v5.1.2 /Users/jesusvilar/Code/simplehuman/tektite/ui

No test files found, exiting with code 0

include: src/**/utils/*.test.ts
exclude:  **/node_modules/**, **/.git/**

$ eslint
$ tsc --noEmit
$ tsc --noEmit && vite build
vite v8.4.0 building client environment for production...
transforming...
✓ 17 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.39 kB │ gzip:  0.26 kB
dist/assets/index-mp5qgjf5.css    0.15 kB │ gzip:  0.13 kB
dist/assets/index-DW8FupRt.js   219.14 kB │ gzip: 68.53 kB

✓ built in 121ms
```
