---
id: 01M8M5S7WV0B7BD2TJB0TF39PJ
kind: ticket
title: 'Serve: startup, status, OpenAPI, actor and shutdown'
parent: ui-api-tektite-serve-0tq
---
Spec: spec/serve.feature, rules 'The server starts safely', 'The server describes itself', 'The server acts as one actor' and 'The server is safe to leave running'. tektite serve on huma with --addr, --actor, --allow-run and --cors-origin, /api/v1/status, /openapi.json, versioned paths, serialised writes and graceful shutdown. A request can never set the actor.
