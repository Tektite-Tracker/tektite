---
id: 01M8M25ARA2GSWC6Y9NDSES1R4
kind: ticket
title: 'UI: OpenAPI codegen for types and TanStack Query hooks'
parent: ui-repo-foundation-and-architecture-yj3
---
Hey API generates types, a typed client and useQuery/useMutation hooks into ui/src/shared/api from a committed openapi.json snapshot, via `pnpm codegen`. The output is gitignored and never hand-edited. CI fails when the snapshot differs from the one the Go build generates.
