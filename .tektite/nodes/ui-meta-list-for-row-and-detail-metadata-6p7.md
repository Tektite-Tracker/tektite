---
id: 01M8PF62FBCQV6K5TZEN97E6P7
kind: ticket
title: 'UI: Meta list for row and detail metadata'
parent: ui-review-follow-ups-8y1
---
Rows and detail panes repeat icon, title and a run of {x ? <Text tone=muted size=sm>..</Text> : null}. Add a Meta/MetaList component that skips empty values and use it in the *Row and *Detail components. Replace the raw span/className mixes (e.g. EvidenceRow) with shared components, and move the passing/failing/unknown mapping out of the component into utils/selectors.ts.
