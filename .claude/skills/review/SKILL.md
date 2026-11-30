---
name: review
description: Review the tektite codebase, a given path, or the current diff across six lenses (deduplication, consistency, architecture, correctness, security, performance). Report-only: ranks findings by severity and never edits code. Use when asked to review, audit or check tektite code. Applying the fixes belongs to the refactor skill.
---

# Review tektite

Scope is the argument (a path or a diff such as `main...HEAD`), else the whole repo. Read AGENTS.md first; it is the rulebook for layout, conventions, comments, tests and commits.

## Rules

- Report only. Do not edit code, `spec/` or `.tektite/`, and do not open PRs.
- Report only what you can point to: a location and, for bugs, a concrete failing input or state.
- Spec scenarios with no test are reported, not invented.

## Process

1. Read the scope through each lens below. Do not edit.
2. Report findings ranked high, medium, low: location, lens, the problem, the proposed fix, and whether it is safe (behaviour-preserving) or needs a decision.
3. Stop. The user picks what to fix; behaviour-preserving fixes go through the refactor skill.

## Lenses

- **Deduplication.** Repeated helpers, near-identical mappers or commands, copy-pasted tests. Merge only when the copies really mean the same thing; leave look-alikes that differ on purpose.
- **Consistency.** Same names, constants, error kinds, exit codes, flags and output shapes for the same concepts across the codebase. Follow the conventions in AGENTS.md.
- **Architectural integrity.** The layering in AGENTS.md holds: the public package stays pure, front ends stay thin, shared logic lives where a second front end can reuse it, and dependencies point the right way.
- **Correctness.** Edge cases, error paths, partial writes, and write commands that are not safe to run twice. Spec scenarios with no test are reported, not invented.
- **Security.** Anything built from untrusted input (refs, frontmatter, imported files, flags): path confinement, size and depth limits, failures as diagnostics rather than panics, command execution, file permissions.
- **Performance.** Repeated loads of the same data, quadratic scans, work that scales badly with large stores or imports. Measure before changing a hot path.

## UI lens (when the scope includes `ui/`)

Read `ui/AGENTS.md` too.

- **No state in `data-*` attributes.** Our own components must not hold or pass state through `data-*` attributes (`data-open`, `data-active`, `data-variant`, `data-state` and the like), neither to style from SCSS nor to read from JS or tests. Express state with props and typed variants mapped to SCSS module classes. The one exception is styling against the `data-*` attributes React Aria Components sets itself (`data-pressed`, `data-focused`, `data-selected`, ...), which is reported only if our code also sets or reads them by hand. Test hooks use roles, labels and text, not `data-testid`, unless nothing accessible fits.

- **Markup that should be a component.** A lot of custom markup with classes smells like duplication or a poor abstraction. Report blocks that are encapsulated enough to have a name and a job but are inlined, even with a single consumer (do not wait for a second use), and pairs of near-identical components that want a third abstraction with two specialized consumers. Check for an existing shared component or React Aria part first.

## Output

Findings first, ranked, then stop.
