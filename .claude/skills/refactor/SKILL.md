---
name: refactor
description: Applies code changes: takes findings from the review skill and lands the behaviour-preserving fixes as small one-theme PRs. Use when asked to refactor, clean up or tidy tektite code, or to apply review findings.
---

# Refactor tektite

Scope is the argument (a path or a diff such as `main...HEAD`), else the whole repo. Read AGENTS.md first; it is the rulebook for layout, conventions, comments, tests and commits.

## Rules

- Behaviour-preserving only. If a fix changes behaviour, report it as a finding and stop; do not fold it into a refactor PR.
- Finding new problems is the review skill's job. Do not go hunting; apply what was reported.
- Never change `spec/` silently. If a scenario must change, say so in the PR text.
- One theme per PR, small enough to review at a glance. Follow AGENTS.md for branches, commits and CI. Do not merge.
- Tests must be green before and after.

## Process

1. Take the findings to apply: from the user, from a prior review report, or by running the review skill on the scope first.
2. Confirm which findings to apply. Skip any that need a decision or change behaviour.
3. Group the chosen fixes into small PRs and apply them one at a time.

## Output

The list of PRs with branch, commit line and the finding each covers.
