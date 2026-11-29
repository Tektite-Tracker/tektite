---
id: 01M8M25AHD3DDSZ12956SFV0TQ
kind: plan
title: 'UI API: tektite serve'
parent: web-ui-m87
---
Implements spec/serve.feature: a versioned local HTTP API built with huma on stdlib net/http, calling internal/view and internal/service so gates and actor rules match the CLI. The OpenAPI document is generated, attached to each release and drift-checked in CI. Scenarios name the behaviour; Go tests name the scenario titles with t.Run, per AGENTS.md.
