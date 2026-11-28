# Import

Import is one-way and one-time: tektite reads an export file and writes nodes. The source is never modified, and running it again skips what was already imported.

```sh
tektite import beads  --from .beads/issues.jsonl
tektite import linear --from linear.csv
tektite import jira   --from jira.csv
```

Beads defaults to `.beads/issues.jsonl`. Linear takes a CSV or the JSON the Linear API or MCP server returns, and Jira takes a CSV or JSON export. The format is detected from the content. Each node keeps its tracker in `source` and its original id in `source_id`.

## The mapping

Statuses and priorities are mapped to tektite's. Tektite proposes a value from the status category, then timestamps, then name keywords, and asks only about values it cannot place:

```console
$ tektite import linear --from linear.csv --dry-run
mapping:
  status "In Dev" -> active
  status "Legal Hold" -> blocked
  status "Shipped" -> done
  priority "High" -> high
would create T-1 ticket Epic work
3 created, 0 skipped, 0 links
```

`--dry-run` writes nothing. In a terminal an ambiguous value gets a prompt, with a best guess you can accept with enter. Without a terminal, pass `--yes` to take the guesses; a value with no guess exits 2 and is never mapped to open.

## Saved mapping

A confirmed mapping is saved to `.tektite/import/<source>.yaml` and reused, so later imports of newer exports ask only about new values:

```yaml
status:
    In Dev: active
    Legal Hold: blocked
    Shipped: done
priority:
    High: high
    Urgent: critical
```

Edit it by hand, or pass `--map file.yaml` to use a file without asking or saving.
