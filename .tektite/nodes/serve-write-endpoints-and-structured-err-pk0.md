---
id: 01M8M5S7YX9VVF46AA6B1Q0PK0
kind: ticket
title: 'Serve: write endpoints and structured errors'
parent: ui-api-tektite-serve-0tq
---
Spec: spec/serve.feature, rules 'Writes use the services' and 'Errors are structured'. One endpoint per verb, error kinds mapped to 400, 404, 409, 422 and 403 with the gates and diagnostics, and --allow-run gating attach-evidence --run and rerun.
