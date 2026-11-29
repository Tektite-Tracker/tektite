## tektite events

List events across nodes, newest first

```
tektite events [flags]
```

### Options

```
      --actor string    only events by this actor
      --all             include events on archived nodes
      --before string   only events older than the event with this id
  -h, --help            help for events
      --kind string     only events on nodes of this kind
      --limit int       maximum number of events, 50 when not set
      --type string     only events of this type
      --under string    only events on this node and its descendants, unlike ls --under which excludes the node itself
```

### Options inherited from parent commands

```
      --json          print JSON instead of text
      --root string   project directory that holds .tektite/
```

### SEE ALSO

* [tektite](tektite.md)	 - Git-like, local-first work tracking for humans and agents

