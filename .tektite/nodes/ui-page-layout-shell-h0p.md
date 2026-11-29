---
id: 01M8M34HP5Y1XVFPWY7YNDDH0P
kind: ticket
title: 'UI: page layout shell'
parent: ui-repo-foundation-and-architecture-yj3
---
The app frame in src/shared/components: sidebar region, main region, optional detail pane, page header (title, breadcrumbs, actions) and a footer status bar. One DOM structure that adapts mobile first. Semantic landmarks, no wrapper elements added only for styling.

Spec: spec/ui/shell.feature (footer and navigation rules, layout regions). Implement the scenarios; the feature file is the acceptance reference.
