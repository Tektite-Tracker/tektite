# Agent setup

Every agent can use the CLI. Agents that speak MCP can also use `tektite mcp`, which serves the same verbs over stdio.

Run `tektite init --agent-snippet` once. It adds a short note to AGENTS.md or CLAUDE.md that points agents at `tektite prime`, the briefing with the workflow and exit codes.

## Claude Code

```sh
claude mcp add tektite -- tektite mcp
```

Without MCP, the snippet in CLAUDE.md is enough: Claude Code runs the CLI directly.

## MCP server

```json
{ "mcpServers": { "tektite": { "command": "tektite", "args": ["mcp"] } } }
```

Tools that run shell commands to record evidence are off unless you add `--allow-run` to `args`.

## Codex

In `~/.codex/config.toml`:

```toml
[mcp_servers.tektite]
command = "tektite"
args = ["mcp"]
```

Codex reads AGENTS.md, so the snippet from `tektite init` covers the CLI path.

## Cursor

In `.cursor/mcp.json`, use the same JSON as above. For the CLI path, put the snippet in AGENTS.md or a Cursor rule.

Agents identify themselves with `--actor agent:<model>/<session>` or `TKT_ACTOR`. An agent cannot approve a plan or override a gate; see [policy-gates](policy-gates.md).
