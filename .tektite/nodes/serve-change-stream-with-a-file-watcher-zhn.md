---
id: 01M8M5S7ZMQ9NS6JXJCA8JWZHN
kind: ticket
title: 'Serve: change stream with a file watcher'
parent: ui-api-tektite-serve-0tq
---
Spec: spec/serve.feature, rule 'Clients are told about changes'. A watcher over .tektite/ and a server-sent events endpoint at /api/v1/changes, with debounced events naming node refs and what changed, a keep-alive comment and a refetch event on reconnect.
