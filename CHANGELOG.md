# Changelog

Releases are cut from commit types on merge to `main`, and the full notes for each are on the [releases page](https://github.com/tektite-tracker/tektite/releases). This file keeps the user-visible changes in one place.

## Unreleased

- `tektite docs` lists and prints the built-in guides and the generated CLI reference, offline.
- `tektite prime` points agents at `tektite docs`.

## 0.12.1 (2026-11-28)

- Fixed: Jira and Linear import files over 64 MiB are refused.
- Fixed: the MCP server answers malformed `initialize` params with an invalid-params error.
- Fixed: a blank `EDITOR` is a usage error, not a panic.

## 0.12.0

- Added `tektite archive` and `tektite unarchive` for done and dropped nodes.

## 0.11.0

- Added `ls --blocked`. Dependency cycles are reported by `check` as errors.

## 0.10.0

- Added `ls --label` and `ls --priority`, and a warning for unknown priorities.

## 0.9.1

- Fixed: Jira and Linear imports drop "won't do" resolutions, read Spanish statuses and keep Jira rich text marks.

## 0.9.0

- Added `import linear` for the JSON saved from the Linear API or MCP server.

## 0.8.0

- Added `import jira` (CSV and JSON) and `import linear` (CSV).

## 0.7.0

- Imports share one engine with a mapping wizard. The confirmed mapping is saved to `.tektite/import/<source>.yaml`.

## 0.6.0

- `migrate-beads` became `tektite import beads`.

## 0.5.0

- Added beads import, using beads timestamps and importing tombstones as dropped.

## 0.4.0

- `tektite init` offers an agent snippet, and `tektite prime` prints the agent briefing.

## 0.3.0

- Added `ls --needs approval|override|review`.

## 0.2.0

- Renamed the binary from `tkt` to `tektite`, with a `tk` alias.

## 0.1.0 (2026-11-27)

First release: the parser, store and `check`, the core CLI, claims as expiring leases, `next` and `context`, evidence with provenance, plan revisions, policy gates with `approve` and `policy explain`, and the MCP server.
