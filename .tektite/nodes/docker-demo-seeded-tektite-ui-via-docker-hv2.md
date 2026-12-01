---
id: 01M8R5FWT0P039NJT9N4JW4HV2
kind: ticket
title: 'Docker demo: seeded tektite UI via docker compose'
parent: web-ui-m87
priority: low
---
Add a Dockerfile and compose file that build tektite and the UI and serve a throwaway seeded repository (the same seed as pnpm dev), so people can try tektite with docker compose up without installing Go or Node.

Demo only: serve takes one --actor for every visitor, so a team image is blocked on identity-resolve-the-human-actor-per-use-0hn.
