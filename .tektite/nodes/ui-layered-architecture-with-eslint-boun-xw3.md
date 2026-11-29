---
id: 01M8M25APKHCVM2XBWH295TXW3
kind: ticket
title: 'UI: layered architecture with ESLint boundaries'
parent: ui-repo-foundation-and-architecture-yj3
---
Create src/shared, src/domains and src/routes. Enforce routes -> domains -> shared with an ESLint boundaries rule. Add the fixed util kinds as files (predicates, filters, selectors, transforms, comparators, groupers, formatters, parsers) and a lint rule or check that rejects other util files. Write the UI repo AGENTS.md from the Web UI spec brief.

Also document in the UI AGENTS.md that spec/ui/*.feature is the definition and acceptance reference for each screen, written before the code and changed first when behaviour changes. There is no coverage script for the UI.
