# tektite

A local issue and work tracker for humans and AI agents. Tickets, specs and plans are markdown files in your git repo. The CLI is `tektite`, also available as `tk` when installed with Homebrew or via `make build`.

Specs, plans, tickets, gaps and evidence are plain `.md` files under `.tektite/`. Agents pick up work with `tektite next`, get a prompt-ready briefing with `tektite context`, take an expiring lease with `tektite claim`, and prove they are done with `tektite attach-evidence`. Humans review in git. There is no server, no account and no database.

Use it when you want a coding agent (Claude Code, Codex, Cursor or similar) to work from a durable plan, not a chat history: the plan, the open gaps and the proof of each claim stay in the repo, versioned with the code.

A tracker that agents can only create and update goes stale and looks authoritative. Tektite makes closing the work part of the work: an agent cannot mark a ticket done without evidence, and policy gates and human plan approval are enforced at the CLI and MCP level, not left as advice in an instructions file. Sync is plain git with one file per writer, so there is nothing to break.

## Why not Beads, Backlog.md or git-bug?

Those tools keep tickets in git too, and they are good at it. They record what someone says the state of the work is. Tektite also records the proof, and refuses to move on without it.

- **Closing needs evidence.** `set-status done` fails with exit 5 until evidence from a real command run is attached, with its output, exit code and commit. A tracker that agents can only update drifts into confident fiction; here "done" means something was run.
- **Plans need a human.** Policy gates can hold `claim` until a person runs `tektite approve`, and revisions are diffable. Agents cannot approve or override.
- **The rules are enforced, not suggested.** Gates apply at the CLI and over MCP, so they do not depend on an agent following an instructions file.
- **Nothing to run.** One binary and plain markdown files: no database, no daemon, no server, no index to rebuild. Everything is readable and reviewable in a git diff.
- **Merges stay clean.** State is append-only event files, one per writer, so two agents never edit the same file.

If you want a bug tracker with GitHub bridges, git-bug may fit better. Tektite is for work you need to be able to audit afterwards, without adding infrastructure. It can import from Beads, Linear and Jira (`tektite import`).

## Install

```sh
brew install tektite-tracker/tap/tektite
```

Or download a binary for Linux, macOS or Windows from the [releases page](https://github.com/tektite-tracker/tektite/releases), or build from source with `make build` (Go 1.24+). Check it with `tektite --version`.

## Quickstart

```sh
tektite init
tektite new spec "Retry failed uploads"
tektite new ticket "Add backoff to the uploader" --parent retry-failed-uploads-3fa
tektite next --claim --actor agent:claude/session-1
tektite context add-backoff-to-the-uploader-9c1
tektite attach-evidence add-backoff-to-the-uploader-9c1 --run "go test ./..." --claim "backoff tests pass"
tektite set-status add-backoff-to-the-uploader-9c1 done --actor agent:claude/session-1
tektite check
```

References are a slug plus a short hash. The hash is the identity, so a renamed title still resolves. `tektite new` prints the reference to use. Add `--json` to any command for machine-readable output.

## Documentation

The pages under [docs/](docs/index.md) are also built into the binary: `tektite docs` lists the topics and `tektite docs <topic>` prints one, offline and matching the installed version.

## For agents

`tektite init` offers to add a short snippet to AGENTS.md or CLAUDE.md (`--agent-snippet` adds it without asking, `--no-agent-snippet` skips it), and `tektite prime` prints the steps below as prompt-ready text (`--json` for a document).

Run these in order:

1. `tektite next --claim --actor agent:<model>/<session>` returns the best unblocked ticket and takes a 30 minute lease on it.
2. `tektite context <ref>` returns the node, its ancestor specs, open gaps, recent evidence and links, trimmed to a token budget (`--budget N`).
3. Do the work. `tektite heartbeat <ref>` extends the lease, `tektite note <ref> "text"` records progress, and `tektite new gap` records something left open.
4. `tektite attach-evidence <ref> --run "<command>"` runs a command and stores its output, exit code and commit as evidence. `tektite close-gap <ref>#<block> --evidence <ref>` closes a gap with it.
5. `tektite set-status <ref> done`. If a policy gate is not met the command exits 5 and says what is missing. An agent cannot override a gate.

Exit codes: 0 ok, 1 error, 2 usage, 3 not found, 4 conflict (someone else holds the lease), 5 policy violation.

### MCP server

`tektite mcp` serves the same verbs over the Model Context Protocol on stdio. Add it to your agent's MCP config:

```json
{
  "mcpServers": {
    "tektite": { "command": "tektite", "args": ["mcp"] }
  }
}
```

Tools: `tektite_show`, `tektite_ls`, `tektite_next`, `tektite_context`, `tektite_check`, `tektite_policy_explain`, `tektite_new`, `tektite_set_status`, `tektite_note`, `tektite_link`, `tektite_unlink`, `tektite_approve`, `tektite_revise`, `tektite_close_gap`, `tektite_claim`, `tektite_heartbeat`, `tektite_release`, `tektite_attach_evidence`, `tektite_rerun`. Running commands to record evidence is off unless you start the server with `--allow-run`.

## Commands

| Area | Commands |
| --- | --- |
| Set up | `init`, `new`, `fmt`, `schema` |
| Find work | `next`, `ls`, `show`, `context` |
| Work | `claim`, `heartbeat`, `release`, `set-status`, `note`, `link`, `unlink` |
| Prove | `attach-evidence`, `rerun`, `close-gap` |
| Plans | `revise`, `revisions`, `diff`, `approve` |
| Rules | `policy explain`, `check`, `check --stale` |
| Housekeeping | `gc`, `completion`, `mcp` |

Run `tektite <command> --help` for flags.

## How it works

- A **node** is a markdown file with frontmatter: `id` (ULID), `kind`, `title`, `parent`. `kind` is open (spec, plan, ticket, gap, evidence, decision, or your own). Nodes nest to any depth.
- Volatile state (status, claims, notes, links, approvals) lives in append-only **event** files next to the node, folded into current state when read. Two people or agents writing at once add files and never edit the same one, so git merges stay clean.
- **Evidence** is content-addressed under `.tektite/blobs/` with provenance: actor, time, commit, command and exit code.
- **Policy gates** in `.tektite/policy.md` block `claim` and `set-status done` until a plan is approved, evidence passes or gaps are closed. Only humans can `tektite approve` or pass `--override`.
- The parser is lenient. Any markdown file is a valid node, and `tektite check` reports problems without blocking reads.
- Actors are declared strings such as `human:jesus` or `agent:claude-opus/session-1`. Set one with `--actor` or `TKT_ACTOR`.

Layout:

```
.tektite/
  nodes/<slug-hash>.md
  events/<slug-hash>/<ulid>.md
  blobs/<hash>
  policy.md
  schemas/<kind>.md
```

## Library

The `parse` package turns bytes into nodes, events and diagnostics with no I/O, so other tools can reuse it: `github.com/tektite-tracker/tektite/parse`.

## Docs

- [`spec/`](spec/): Gherkin feature files, the source of truth for behaviour.
- [`docs/design.md`](docs/design.md): design decisions and why.
- [`AGENTS.md`](AGENTS.md): how to change this repo.
- [`ROADMAP.md`](ROADMAP.md) and [`SECURITY.md`](SECURITY.md).
- [`CHANGELOG.md`](CHANGELOG.md): generated at release time from the same notes as the [releases page](https://github.com/tektite-tracker/tektite/releases), which is where to find release notes.

## Status

The parser, CLI, agent verbs, evidence, plan revisions, policy gates and MCP server are built. The local web UI is not.
