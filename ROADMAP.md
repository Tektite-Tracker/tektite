# Roadmap

Tektite stays small on purpose: files in git, one binary, no server. This page says where it is and what may come. Nothing here is a promise or a date.

## Built

The parser, the CLI, agent verbs (`next`, `claim`, `context`, `attach-evidence`), plan revisions and approval, policy gates, the MCP server, one-way import from beads, Linear and Jira, archive, and built-in docs with `tektite docs`. Behaviour is defined in [`spec/`](spec/).

## Next

- Specified but not yet built: `tektite tree`, text search, `tektite spawn` for child nodes, and opt-in auto-commit.
- The local web UI, `tektite ui`, served from the binary on localhost with live updates. It comes after the format is proven with real agent use.
- Import from GitHub Issues.
- Reaching 1.0: the file format and the exit codes stop changing without a major version.

## Not planned

- A hosted service, accounts or a database.
- Outbound sync to other trackers. Import is one-way and one-time.
- Signed actors. Trust comes from git, and gates are team process, not security.

To propose something, open an issue. A change to behaviour starts as a scenario in `spec/`, as described in [CONTRIBUTING.md](CONTRIBUTING.md).
