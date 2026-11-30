import { splitWikilinks, wikilinkScheme } from './parsers';

export type Crumb = { label: string; ref?: string };

type Titled = { ref: string; title: string };

export const toCrumbs = (
  node: Titled,
  ancestors: ReadonlyArray<string>,
  titles: ReadonlyMap<string, string>,
): Crumb[] => [
  ...[...ancestors].reverse().map((ref) => ({ ref, label: titles.get(ref) ?? ref })),
  { label: node.title },
];

type MdNode = { type: string; value?: string; url?: string; children?: MdNode[] };

const skipped = new Set(['code', 'inlineCode', 'link', 'linkReference', 'definition']);

export const wikilinkUrl = (target: string) => `${wikilinkScheme}${encodeURIComponent(target)}`;

const rewriteText = (child: MdNode): MdNode[] => {
  const parts = splitWikilinks(child.value ?? '');
  return parts.every((part) => part.link === null)
    ? [child]
    : parts.map<MdNode>((part) =>
        part.link
          ? { type: 'link', url: wikilinkUrl(part.link.target), children: [{ type: 'text', value: part.link.label }] }
          : { type: 'text', value: part.text },
      );
};

const rewrite = (node: MdNode) => {
  if (node.children && !skipped.has(node.type)) {
    node.children = node.children.flatMap((child) => {
      const isText = child.type === 'text' && child.value !== undefined;
      if (!isText) rewrite(child);
      return isText ? rewriteText(child) : [child];
    });
  }
};

export const remarkWikilinks = () => (tree: MdNode) => rewrite(tree);
