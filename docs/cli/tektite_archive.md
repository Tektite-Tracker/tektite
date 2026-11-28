## tektite archive

Move done and dropped nodes into .tektite/archive/

```
tektite archive <ref>... | --done [--older-than <duration>] [flags]
```

### Options

```
      --done                select every done or dropped node
      --dry-run             list what would move without moving it
  -h, --help                help for archive
      --older-than string   with --done, only nodes whose last event is older than this, such as 30d, 2w or 720h
```

### Options inherited from parent commands

```
      --json          print JSON instead of text
      --root string   project directory that holds .tektite/
```

### SEE ALSO

* [tektite](tektite.md)	 - Git-like, local-first work tracking for humans and agents

