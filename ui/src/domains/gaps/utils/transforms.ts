import type { ListItem, ShowDoc } from '@/shared/api/generated/types.gen';
import { isClosedStatus, isPassing } from './predicates';

type Named = { ref: string; title: string };

export type GapRow = {
  key: string;
  kind: 'gap' | 'item';
  text: string;
  closed: boolean;
  host: Named;
  blocks: Named[];
  block: string;
  evidence: string;
  passing: Named[];
};

export const toGapRows = (
  gaps: ReadonlyArray<ListItem>,
  hosts: ReadonlyArray<ShowDoc>,
  nodes: ReadonlyArray<ListItem>,
): GapRow[] => [
  ...gaps.map((gap) => ({
    key: `gap:${gap.ref}`,
    kind: 'gap' as const,
    text: gap.title,
    closed: isClosedStatus(gap.status),
    host: { ref: gap.ref, title: gap.title },
    blocks: nodes
      .filter((node) => (node.blocked_by ?? []).includes(gap.ref))
      .map((node) => ({ ref: node.ref, title: node.title })),
    block: '',
    evidence: '',
    passing: [],
  })),
  ...hosts.flatMap((host) =>
    (host.open_items ?? []).map((item) => ({
      key: `item:${host.ref}:${item.block}`,
      kind: 'item' as const,
      text: item.text,
      closed: item.closed,
      host: { ref: host.ref, title: host.title },
      blocks: [{ ref: host.ref, title: host.title }],
      block: item.block,
      evidence: item.evidence ?? '',
      passing: (host.evidence ?? [])
        .filter(isPassing)
        .map((evidence) => ({ ref: evidence.ref, title: evidence.claim || evidence.title })),
    })),
  ),
];
