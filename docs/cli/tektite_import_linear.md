## tektite import linear

Import a Linear CSV or JSON export into nodes

```
tektite import linear [flags]
```

### Options

```
      --actor string   actor recorded on imported events
      --dry-run        print the proposed mapping and what would be imported without writing
      --from string    path to the Linear CSV export or the JSON saved from the Linear API or MCP
  -h, --help           help for linear
      --map string     mapping file to use instead of asking or the saved mapping
      --yes            accept the proposed mapping for ambiguous values without asking
```

### Options inherited from parent commands

```
      --json          print JSON instead of text
      --root string   project directory that holds .tektite/
```

### SEE ALSO

* [tektite import](tektite_import.md)	 - Import issues from another tracker's file export, once and one way

