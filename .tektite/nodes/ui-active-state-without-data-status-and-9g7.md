---
id: 01M8PF62GSQZRR5YCYXF4FC9G7
kind: ticket
title: 'UI: active state without data-status and a safe storage helper'
parent: ui-review-follow-ups-8y1
---
Sidebar styles [data-status=active]; make it a prop mapped to a module class. Document in ui/AGENTS.md that the root data-theme and data-density attributes are the one allowed exception (global theming). Add one shared safe-storage helper (read, write, remove, tolerant of private-mode failures) and use it in useCollapsed, useSettings and useViews, removing the probe key in useViews.
