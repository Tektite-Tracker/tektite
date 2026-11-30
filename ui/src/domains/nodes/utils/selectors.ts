type OpenItem = { block: string; closed: boolean; text: string; evidence?: string };
type GapNode = { ref: string; title: string; status: string };

export type GapRow = { key: string; text: string; closed: boolean; ref?: string };

export const selectGapRows = (items: ReadonlyArray<OpenItem> | null | undefined, gaps: ReadonlyArray<GapNode> | null | undefined): GapRow[] => [
  ...(items ?? []).map((item) => ({ key: `item:${item.block}`, text: item.text, closed: item.closed })),
  ...(gaps ?? []).map((gap) => ({ key: `gap:${gap.ref}`, text: gap.title, closed: gap.status === 'done' || gap.status === 'dropped', ref: gap.ref })),
];

export const selectOwnEvents = <T extends { ref: string }>(events: ReadonlyArray<T> | null | undefined, ref: string): T[] => (events ?? []).filter((event) => event.ref === ref);
