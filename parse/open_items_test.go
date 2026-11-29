package parse_test

import (
	"testing"

	"github.com/tektite-tracker/tektite/parse"
)

const openItemFrontmatter = "---\nid: 01HZ3K8Q5W2X9N4T7V6B1C0D45\nkind: ticket\ntitle: Retry\n---\n"

func TestNode_OpenItems(t *testing.T) {
	t.Run("A checklist item with a block id is an open item", func(t *testing.T) {
		n, d := parse.ParseNode("n.md", []byte(openItemFrontmatter+"- [ ] <!-- g:01HZ3KB2 --> missing retry on 429\n"))
		if len(n.Blocks) != 1 || !n.Blocks[0].Open || n.Blocks[0].ID != "01HZ3KB2" || n.Blocks[0].Text != "missing retry on 429" {
			t.Errorf("blocks = %+v", n.Blocks)
		}
		if hasCode(d, parse.CodeDeprecatedName) {
			t.Errorf("diagnostics = %v", d)
		}
	})

	t.Run("A hand-written open items section", func(t *testing.T) {
		n, d := parse.ParseNode("n.md", []byte(openItemFrontmatter+"## Open items\n\n- [ ] one\n- [ ] two\n"))
		if len(n.Blocks) != 2 || !n.Blocks[0].Open || !n.Blocks[1].Open {
			t.Errorf("blocks = %+v", n.Blocks)
		}
		if hasCode(d, parse.CodeDeprecatedName) {
			t.Errorf("diagnostics = %v", d)
		}
	})

	t.Run("The old section name still works", func(t *testing.T) {
		n, d := parse.ParseNode("n.md", []byte(openItemFrontmatter+"## Gaps\n\n- [ ] one\n- [ ] two\n"))
		if len(n.Blocks) != 2 || !n.Blocks[0].Open || !n.Blocks[1].Open {
			t.Errorf("blocks = %+v", n.Blocks)
		}
		if !hasCode(d, parse.CodeDeprecatedName) {
			t.Errorf("diagnostics = %v", d)
		}
	})
}
