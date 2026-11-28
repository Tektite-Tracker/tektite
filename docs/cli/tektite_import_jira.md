## tektite import jira

Import a Jira CSV or JSON export into nodes

```
tektite import jira [flags]
```

### Options

```
      --actor string   actor recorded on imported events
      --dry-run        print the proposed mapping and what would be imported without writing
      --from string    path to the Jira CSV export or the JSON saved from the Jira search API
  -h, --help           help for jira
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

