# Approver inbox

`tektite ls --needs <what>` lists the nodes that are waiting on a human.

```console
$ tektite ls --needs approval
retry-uploads-zst  plan  open  -  -  Retry uploads
```

- `approval`: plans with no approval at their current revision, when a `plan-approval` gate exists. Approve with `tektite approve <ref>`.
- `override`: tickets in review that fail a completion gate. A human either gets the missing evidence or open item closed, or runs `set-status <ref> done --override "reason"`.
- `review`: every node with status `review`.

Combine it with `--kind`, `--label` or `--under` to narrow the inbox, and use `--json` for scripts. An empty inbox prints nothing, or `[]` with `--json`. See [policy-gates](policy-gates.md) for the gates behind it.
