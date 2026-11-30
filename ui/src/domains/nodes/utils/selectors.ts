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

type Approval = { actor: string; at: string; revision: number };

export type ApprovalState = { approved: boolean; voided: boolean; approval: Approval | null };

export const selectEffectiveRevision = (revision: number): number => Math.max(revision, 1);

export const selectApprovalState = (
  approvals: ReadonlyArray<Approval> | null | undefined,
  revision: number,
): ApprovalState => {
  const list = approvals ?? [];
  const effective = selectEffectiveRevision(revision);
  const current = list.find((approval) => approval.revision === effective) ?? null;
  const latest = list.reduce<Approval | null>(
    (best, approval) => (best && best.revision >= approval.revision ? best : approval),
    null,
  );
  return { approved: current !== null, voided: current === null && latest !== null, approval: current ?? latest };
};

export type Comparison = { from: number; to: number };

export const selectDefaultComparison = (
  numbers: ReadonlyArray<number>,
  approvals: ReadonlyArray<Approval> | null | undefined,
  revision: number,
): Comparison | null => {
  const older = numbers.filter((number) => number < revision).sort((a, b) => b - a);
  const approved = (approvals ?? []).map((approval) => approval.revision).filter((number) => older.includes(number));
  const from = approved.length > 0 ? Math.max(...approved) : (older[0] ?? null);
  return from === null ? null : { from, to: revision };
};
