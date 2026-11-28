## tektite attach-evidence

Attach a file or stdin as evidence to a node

```
tektite attach-evidence <ref> [flags]
```

### Options

```
      --actor string     actor recorded on the event
      --allow-large      store a file above the size cap
      --claim string     what the evidence is meant to prove
      --command string   command that produced the evidence
      --exit-code int    exit code of the command
      --file string      file to attach, or - to read stdin
  -h, --help             help for attach-evidence
      --run string       run a command and store its output as evidence
```

### Options inherited from parent commands

```
      --json          print JSON instead of text
      --root string   project directory that holds .tektite/
```

### SEE ALSO

* [tektite](tektite.md)	 - Git-like, local-first work tracking for humans and agents

