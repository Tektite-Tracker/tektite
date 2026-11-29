---
id: 01M8MJKWX38EGKTGCPQXYE8H56
kind: evidence
title: ui lint, typecheck, test:lint-rules (15 pass/fail checks) and build pass
parent: ui-layered-architecture-with-eslint-boun-xw3
evidences:
  - ui-layered-architecture-with-eslint-boun-xw3
claim: ui lint, typecheck, test:lint-rules (15 pass/fail checks) and build pass
provenance:
  actor: agent:claude-sonnet/tkt-ui
  at: "2026-11-29T21:15:44Z"
  command: cd ui && pnpm lint && pnpm typecheck && pnpm test:lint-rules && pnpm build
  commit: aa70a0d
  dirty: true
  exit_code: 0
---
```
$ eslint
$ tsc --noEmit
$ node scripts/check-lint-rules.mjs
15 lint rule checks passed
$ tsc --noEmit && vite build
vite v8.4.0 building client environment for production...
transforming...
✓ 17 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.39 kB │ gzip:  0.26 kB
dist/assets/index-mp5qgjf5.css    0.15 kB │ gzip:  0.13 kB
dist/assets/index-DW8FupRt.js   219.14 kB │ gzip: 68.53 kB

✓ built in 132ms
```
