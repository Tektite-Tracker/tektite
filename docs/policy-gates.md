# Policy gates

Gates are rules in `.tektite/policy.md`. The CLI and MCP server enforce them, and `tektite check` reports violations in existing data. When a gate is not met the command exits 5 and changes nothing.

```markdown
---
version: 1
gates:
  - name: plans require human approval before work
    rule: plan-approval
  - name: tickets require passing evidence before done
    rule: passing-evidence
    kinds: [ticket]
  - name: no open items before done
    rule: no-open-items
    kinds: [ticket]
---
```

`kinds` and `labels` limit where a gate applies. An unknown rule or key makes the policy malformed: `check` reports it and no gate is enforced.

## plan-approval

An agent cannot claim a ticket under a plan until a human approves it.

```console
$ tektite claim add-backoff-1ej
tektite: claim on add-backoff-1ej is blocked by policy
  gate "plans require human approval before work": plan retry-uploads-zst is not approved: it has no approval
hint: ask a human to run `tektite approve` on the plan
$ echo $?
5
$ tektite approve retry-uploads-zst --actor human:ana
```

A new plan revision voids the approval. Approving needs a human actor; an agent's `approve` exits 5.

## passing-evidence

A ticket needs evidence before it can be done.

```console
$ tektite set-status add-backoff-1ej done
tektite: set-status on add-backoff-1ej is blocked by policy
  gate "tickets require passing evidence before done": add-backoff-1ej has no evidence
hint: attach passing evidence with `tektite attach-evidence`; a human can pass --override with a reason
$ tektite attach-evidence add-backoff-1ej --run "go test ./..." --claim "backoff tests pass"
```

## no-open-items

Open items are the checklist items and gap nodes left open. Close them before done. The old rule name `no-open-gaps` is still accepted and `tektite check` notes that it should be renamed.

```console
$ tektite set-status add-backoff-1ej done
tektite: set-status on add-backoff-1ej is blocked by policy
  gate "no open items before done": add-backoff-1ej has 1 open item(s)
    - cover-timeouts-4v3: Cover timeouts
$ tektite set-status cover-timeouts-4v3 done
```

## Inspecting and overriding

`tektite policy explain <ref>` lists each gate that applies, the action it blocks (`claim` or `done`) and whether it is met. `--json` on a blocked command prints `error`, `code`, `hint` and a `gates` list.

A human can pass `--override "reason"` to a completion gate. The reason is recorded and `check` shows it. An agent's override exits 5.

Gates are team process, not security: anyone who can write to the repo can edit the files.
