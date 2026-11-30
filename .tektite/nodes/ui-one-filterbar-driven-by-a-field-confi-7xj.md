---
id: 01M8PF62DWWN1Y0FTQEWBDZ7XJ
kind: ticket
title: 'UI: one FilterBar driven by a field config'
parent: ui-review-follow-ups-8y1
---
Activity, Board, Evidence, Gaps, Inbox and Work each have their own *Filters.tsx (32 to 116 lines) that bind controls to search params. Extract a shared FilterBar (field config in, zod-validated search params out) with the domains as specialised consumers. Behaviour and URLs unchanged; keep the util tests named after scenarios and the e2e tests passing.
