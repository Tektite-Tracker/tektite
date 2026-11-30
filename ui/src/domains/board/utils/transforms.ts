import { boardStatuses, droppedStatus, otherColumn } from './selectors';

type Card = { ref: string; status: string };

export type Column<T extends Card> = { id: string; items: T[] };

export const toColumns = <T extends Card>(cards: readonly T[], showDropped: boolean): Column<T>[] => {
  const known: readonly string[] = [...boardStatuses, droppedStatus];
  const ids = [...boardStatuses, ...(showDropped ? [droppedStatus] : [])];
  const others = cards.filter((card) => !known.includes(card.status));
  return [
    ...ids.map((id) => ({ id, items: cards.filter((card) => card.status === id) })),
    ...(others.length > 0 ? [{ id: otherColumn, items: others }] : []),
  ];
};
