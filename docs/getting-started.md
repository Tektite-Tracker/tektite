# Getting started

Tektite keeps tickets, specs and plans as markdown under `.tektite/` in your repo. There is no server.

```sh
tektite init
tektite new plan "Retry uploads"
tektite new ticket "Add backoff" --parent retry-uploads-zst
```

`new` prints the reference to use later: a slug plus a short hash. The hash is the identity, so renaming a title never breaks a reference.

Work a ticket the way an agent does:

```sh
export TKT_ACTOR=agent:claude/session-1
tektite next --claim
tektite context add-backoff-1ej
tektite attach-evidence add-backoff-1ej --run "go test ./..." --claim "backoff tests pass"
tektite set-status add-backoff-1ej done
tektite check
```

Without `--actor` or `TKT_ACTOR`, the actor is `human:<git user>`. Add `--json` to any command for machine-readable output.

Next: [agent-setup](agent-setup.md) to connect an agent, [policy-gates](policy-gates.md) to require approval and evidence.
