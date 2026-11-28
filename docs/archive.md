# Archive

Done and dropped nodes can move out of the active set into `.tektite/archive/`, with their events and blobs. It is a plain file move, so git history follows it.

```console
$ tektite archive --done --dry-run
would archive add-backoff-1ej
would archive backoff-tests-pass-n7d
would archive cover-timeouts-4v3
$ tektite archive --done --older-than 30d
```

Pass references instead of `--done` to archive specific nodes. Only done or dropped nodes qualify; anything else exits 4 and nothing moves.

Archived nodes still resolve by reference and in `tektite show`, and links to them keep working. `ls`, `next`, `context` and `check` skip them unless you pass `--archived`. Notes and status changes on them exit 4.

```sh
tektite ls --archived
tektite unarchive add-backoff-1ej
```
