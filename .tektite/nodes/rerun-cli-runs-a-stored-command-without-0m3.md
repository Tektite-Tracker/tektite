---
id: 01M8M8EMDY7HPQA9G8H62FD0M3
kind: gap
title: rerun CLI runs a stored command without the --allow-run gate
parent: web-ui-m87
---
tektite rerun executes the stored command of an evidence node with sh -c, while the MCP server only runs commands when started with --allow-run. The CLI path is not gated the same way. Decision for the user: gate it, document it as intended, or leave it. Not fixed.
