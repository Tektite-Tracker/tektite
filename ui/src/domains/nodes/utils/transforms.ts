import type { Crumb } from '@/shared/navigation/Breadcrumbs';

type Titled = { ref: string; title: string };

export const toCrumbs = (node: Titled, ancestors: ReadonlyArray<string>, titles: ReadonlyMap<string, string>): Crumb[] => [
  ...[...ancestors].reverse().map((ref) => ({ ref, label: titles.get(ref) ?? ref })),
  { label: node.title },
];
