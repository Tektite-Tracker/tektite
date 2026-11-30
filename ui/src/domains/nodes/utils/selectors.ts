import type { IconName } from '@/shared/components/Icon/icons';

export const statusOrder = ['active', 'review', 'blocked', 'open', 'done', 'dropped'] as const;
export const linkTypes = ['implements', 'blocks', 'evidences', 'supersedes', 'derived-from'] as const;

type OpenItem = { block: string; closed: boolean; text: string; evidence?: string };
type GapNode = { ref: string; title: string; status: string };

export type GapRow = { key: string; text: string; closed: boolean; ref?: string };

export const selectGapRows = (
  items: ReadonlyArray<OpenItem> | null | undefined,
  gaps: ReadonlyArray<GapNode> | null | undefined,
): GapRow[] => [
  ...(items ?? []).map((item) => ({ key: `item:${item.block}`, text: item.text, closed: item.closed })),
  ...(gaps ?? []).map((gap) => ({
    key: `gap:${gap.ref}`,
    text: gap.title,
    closed: gap.status === 'done' || gap.status === 'dropped',
    ref: gap.ref,
  })),
];

export const selectOwnEvents = <T extends { ref: string }>(
  events: ReadonlyArray<T> | null | undefined,
  ref: string,
): T[] => (events ?? []).filter((event) => event.ref === ref);

const known = (prefix: string, value: string, names: readonly string[], fallback: IconName): IconName =>
  names.includes(value) ? (`${prefix}-${value}` as IconName) : fallback;

export const selectStatusIcon = (status: string): IconName =>
  known('status', status, ['open', 'active', 'blocked', 'review', 'done', 'dropped'], 'status-open');

export const selectKindIcon = (kind: string): IconName =>
  known('kind', kind, ['spec', 'plan', 'ticket', 'gap', 'evidence', 'decision'], 'kind-ticket');

export const selectLeaseIcon = (claimed: boolean): IconName => (claimed ? 'lease-claimed' : 'lease-free');
