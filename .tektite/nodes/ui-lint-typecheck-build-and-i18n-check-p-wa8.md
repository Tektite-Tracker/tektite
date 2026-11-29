---
id: 01M8MK1B8D94M6HERZJHDYXWA8
kind: evidence
title: ui lint, typecheck, build and i18n:check pass with committed en and es catalogs
parent: ui-lingui-setup-f7k
evidences:
  - ui-lingui-setup-f7k
claim: ui lint, typecheck, build and i18n:check pass with committed en and es catalogs
provenance:
  actor: agent:claude-sonnet/tkt-ui
  at: "2026-11-29T21:23:05Z"
  command: cd ui && pnpm lint && pnpm typecheck && pnpm build && pnpm i18n:check
  commit: 2ae08ce
  exit_code: 0
---
```
$ eslint
$ tsc --noEmit
$ tsc --noEmit && vite build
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

✓ built in 240ms
$ lingui extract --clean && (git status --porcelain -- src/shared/i18n/locales | grep -q . && echo 'Catalogs are out of date: run pnpm i18n:extract and commit' && exit 1 || exit 0)
[32m✔[39m Done in 285ms
Catalog statistics for src/shared/i18n/locales/{locale}: 
┌─────────────┬─────────────┬─────────┐
│[32m Language    [39m│[32m Total count [39m│[32m Missing [39m│
├─────────────┼─────────────┼─────────┤
│ en (source) │      1      │    -    │
│ es          │      1      │    1    │
└─────────────┴─────────────┴─────────┘

(Use "pnpm run i18n:extract" to update catalogs with new messages.)
(Use "pnpm run compile" to compile catalogs for production. Alternatively, use bundler plugins: https://lingui.dev/ref/cli#compiling-catalogs-in-ci)
```
