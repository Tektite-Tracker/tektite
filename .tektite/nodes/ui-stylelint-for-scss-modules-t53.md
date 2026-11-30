---
id: 01M8MR95HH7XM5R32JC1MV4T53
kind: ticket
title: 'UI: Stylelint for SCSS modules'
parent: ui-repo-foundation-and-architecture-yj3
---
Add Stylelint for the SCSS modules in ui/.

Scope: stylelint with stylelint-config-standard-scss (and the CSS modules-aware options so :global and composes are accepted), a `pnpm lint:styles` script wired into `pnpm lint` or the ui CI job, `--fix` variant, ignore generated files. Rules worth enforcing: no hard-coded colors, spacing, radii, shadows or z-index outside shared/styles/tokens.scss (use the custom properties), no !important, no ID selectors, no overly deep nesting, class names camelCase for modules, property order not enforced. Fix the existing SCSS to pass, without changing how anything looks. Mention the command in ui/AGENTS.md and the root AGENTS.md. No Tailwind-related config.
