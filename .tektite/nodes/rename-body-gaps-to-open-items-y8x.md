---
id: 01M8M5S7Q9XP76AF7H6TZMSY8X
kind: ticket
title: Rename body gaps to open items
parent: binary-support-for-the-ui-v1c
---
Spec: spec/ui-support.feature, rule 'A body checklist item that blocks a node is an open item, not a gap'. Rename the parser concept, add close-item and the no-open-items gate and the '## Open items' section, keep close-gap, no-open-gaps and '## Gaps' as deprecated aliases with notes, rename the MCP tool to tektite_close_item, update docs/ and the existing spec scenarios that say gap block. Breaking: use a ! commit.
