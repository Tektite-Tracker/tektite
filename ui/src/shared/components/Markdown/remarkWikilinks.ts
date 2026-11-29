import { splitWikilinks } from '@/shared/utils/parsers';

type MdNode = { type: string; value?: string; url?: string; children?: MdNode[] };

const skipped = new Set(['code', 'inlineCode', 'link', 'linkReference', 'definition']);

export const wikilinkUrl = (target: string) => `wikilink:${encodeURIComponent(target)}`;

const rewrite = (node: MdNode) => {
  if (!node.children || skipped.has(node.type)) return;
  node.children = node.children.flatMap((child) => {
    if (child.type !== 'text' || child.value === undefined) {
      rewrite(child);
      return [child];
    }
    const parts = splitWikilinks(child.value);
    if (parts.every((part) => 'text' in part)) return [child];
    return parts.map<MdNode>((part) =>
      'text' in part ? { type: 'text', value: part.text } : { type: 'link', url: wikilinkUrl(part.target), children: [{ type: 'text', value: part.label }] },
    );
  });
};

export const remarkWikilinks = () => (tree: MdNode) => rewrite(tree);
