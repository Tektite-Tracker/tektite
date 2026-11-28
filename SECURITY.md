# Security policy

## Reporting a vulnerability

Please do not open a public issue. Use GitHub's private vulnerability reporting: on the repository's Security tab, choose Report a vulnerability. Include the version (`tektite --version`), what you did and what happened. You will get a reply as soon as a maintainer can, and a fix is released as a patch version with credit if you want it.

## Supported versions

Tektite is below 1.0. Only the latest release gets fixes.

## What is in scope

Tektite is a local tool. It reads and writes files under `.tektite/`, runs no server and makes no network calls. Issues that matter include:

- Reading or writing outside the repository, for example through a crafted reference, path or export file.
- A crash or unbounded memory use from a malformed node, event or import file.
- `tektite mcp` running commands without `--allow-run`.
- Evidence or import content that can inject output into an agent's context beyond the node it belongs to.

## What is not

Policy gates, approvals and overrides are team process, not access control. Actors are unsigned strings, and anyone who can write to the repository can edit the files that record them. Reports that rely on editing `.tektite/` by hand are not vulnerabilities.

`tektite mcp --allow-run` and `tektite attach-evidence --run` execute the commands you or your agent give them, by design.
