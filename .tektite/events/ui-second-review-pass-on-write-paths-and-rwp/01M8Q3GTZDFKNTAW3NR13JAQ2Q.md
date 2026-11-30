---
type: note
actor: human:jvsimplehuman
at: "2026-11-30T20:49:39Z"
---
Findings (read from the code, not run in a browser). Fixed in PR #124: claim/release, status radios and board moves had no pending guard so a quick double press sent two writes, now disabled while pending and palette commands ignore a second run; one 1.18 MB main chunk with no route-level splitting, now 760 kB with autoCodeSplitting; refetch in useGaps, useEvidence and useAgents only refetched the first query. Checked and fine: forms disable submit while pending; approve sends the viewed revision and shows a diff when the plan moved; refused gates render through ActionError. Not done: the board drag has no e2e test (skipped as flaky); board keyboard and screen reader behaviour (move menu, drag) and the palette and dialogs still need a manual pass in a browser. Palette create-node does not navigate to the new node or apply the current scope as parent.
