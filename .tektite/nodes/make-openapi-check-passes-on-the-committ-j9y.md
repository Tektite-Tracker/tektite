---
id: 01M8MJ4QGGTA8CCTTA6NW5DJ9Y
kind: evidence
title: make openapi-check passes on the committed openapi.json
parent: serve-publish-openapi-json-with-releases-hnz
evidences:
  - serve-publish-openapi-json-with-releases-hnz
claim: make openapi-check passes on the committed openapi.json
provenance:
  actor: agent:claude-sonnet/tkt-serve
  at: "2026-11-29T21:07:27Z"
  command: make openapi-check
  commit: 948e6e1
  exit_code: 0
---
```
/Applications/Xcode.app/Contents/Developer/usr/bin/make openapi
scripts/openapi.sh openapi.json dev
Add a tektite snippet for agents to AGENTS.md? [y/N] git diff --exit-code -- openapi.json
```
