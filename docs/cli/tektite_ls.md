## tektite ls

List nodes

```
tektite ls [flags]
```

### Options

```
      --all                    include superseded and archived nodes
      --archived               include archived nodes
      --blocked                only nodes held by a blocker that is not done or dropped
  -h, --help                   help for ls
      --kind string            only nodes of this kind
      --label stringArray      only nodes with this label, repeatable, any of them matches
      --needs string           only nodes waiting on a human: approval, override or review
      --priority stringArray   only nodes with this priority: critical, high, medium or low, repeatable
      --status string          only nodes with this status
      --under string           only descendants of this node
```

### Options inherited from parent commands

```
      --json          print JSON instead of text
      --root string   project directory that holds .tektite/
```

### SEE ALSO

* [tektite](tektite.md)	 - Git-like, local-first work tracking for humans and agents

