---
id: 01M8M2CTBMDYSK6WN5VQH0C6GM
kind: ticket
title: 'UI: release and CI seam for the ui/ package'
parent: ui-repo-foundation-and-architecture-yj3
---
Commit types drive releases of the Go binary, so UI-only changes must not cut one. Decide and implement the scope or type convention (for example ci/chore, or a ui scope the release config ignores), path-filtered CI jobs for ui/, and a pnpm cache. Document it in AGENTS.md.
