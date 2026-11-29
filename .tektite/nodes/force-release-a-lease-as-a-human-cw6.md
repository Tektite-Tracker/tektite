---
id: 01M8M5S7QYH90MVY94AKHGTCW6
kind: ticket
title: Force-release a lease as a human
parent: binary-support-for-the-ui-v1c
---
Spec: spec/ui-support.feature, rule 'A human can force-release a lease'. tektite release --force --reason: human only, reason required, records the actor, reason and that it was forced, shown in history. Needs a fold rule in event/lease.go and service input, plus MCP and docs.
