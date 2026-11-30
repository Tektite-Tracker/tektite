---
id: 01M8MJCVAH5BCTSK2ZTPFDF1WT
kind: evidence
title: pnpm lint, typecheck and build pass in ui/
parent: ui-scaffold-repo-with-vite-react-19-type-rqp
evidences:
  - ui-scaffold-repo-with-vite-react-19-type-rqp
claim: pnpm lint, typecheck and build pass in ui/
provenance:
  actor: agent:claude-sonnet/tkt-ui
  at: "2026-11-29T21:11:53Z"
  command: cd ui && pnpm lint && pnpm typecheck && pnpm build
  commit: c81a89f
  dirty: true
  exit_code: 0
---
```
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

✓ built in 140ms
```
