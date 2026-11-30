---
id: 01M8PF62KYKWKQ4Y8JV0J4JRWP
kind: ticket
title: 'UI: second review pass on write paths and accessibility'
parent: ui-review-follow-ups-8y1
---
Report-only first, then fix what is real: correctness and security of the forms and actions that call write endpoints (approve, force-release, close-item, status change, link, create), error and refused-gate display, double-submit, stale data after SSE changes; keyboard and screen reader behaviour of the board (move menu, drag), command palette and dialogs; bundle size and route-level code splitting. Add the missing board drag e2e test only if it is not flaky.
