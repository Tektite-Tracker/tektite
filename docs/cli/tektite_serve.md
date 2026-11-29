## tektite serve

Serve tektite over a local HTTP API

```
tektite serve [flags]
```

### Options

```
      --actor string         actor every write is recorded as, resolved like the other commands when not set
      --addr string          address to listen on (default "127.0.0.1:7878")
      --allow-run            let clients run shell commands to record evidence
      --cors-origin string   allow cross-origin calls from this origin, none by default
  -h, --help                 help for serve
```

### Options inherited from parent commands

```
      --json          print JSON instead of text
      --root string   project directory that holds .tektite/
```

### SEE ALSO

* [tektite](tektite.md)	 - Git-like, local-first work tracking for humans and agents

