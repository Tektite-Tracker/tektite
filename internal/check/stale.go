package check

import (
	"fmt"
	"strings"

	"github.com/tektite-tracker/tektite/internal/store"
	"github.com/tektite-tracker/tektite/parse"
)

func (c *run) staleEvidence() {
	if !c.opts.Stale || c.opts.Log == nil {
		return
	}
	seen := map[string][]string{}
	for _, nf := range c.snap.Nodes {
		if nf.Node.Kind != parse.KindEvidence {
			continue
		}
		commit := store.EvidenceOfNode(nf).Commit
		if commit == "" {
			continue
		}
		files := relatedFiles(nf)
		key := commit + "\x00" + strings.Join(files, "\x00")
		commits, done := seen[key]
		if !done {
			var err error
			if commits, err = c.opts.Log(commit, files); err != nil {
				commits = nil
			}
			seen[key] = commits
		}
		if len(commits) == 0 {
			continue
		}
		c.add(parse.SeverityWarning, CodeEvidenceStale, nf.Path, 0, fmt.Sprintf("%s is possibly stale: recorded at %s, %d later commits touched related files (%s)", nf.Ref, commit, len(commits), strings.Join(commits, ", ")))
		last := &c.out[len(c.out)-1]
		last.Evidence = nf.Ref
		last.Files = files
		last.Commits = commits
	}
}

func relatedFiles(nf *store.NodeFile) []string {
	files := []string{}
	if list, ok := nf.Node.Fields["files"].([]any); ok {
		for _, f := range list {
			if s := parse.StringOf(f); s != "" {
				files = append(files, s)
			}
		}
	}
	return files
}
