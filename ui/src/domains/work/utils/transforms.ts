import { statusOrder } from '@/domains/nodes/utils/selectors';
import { compareByPriority } from './comparators';
import { otherGroup, selectGroupId } from './selectors';

type Groupable = { ref: string; status: string; priority: unknown; title: string };

export type WorkGroup<T extends Groupable> = { id: string; items: T[] };

export const toStatusGroups = <T extends Groupable>(items: readonly T[]): WorkGroup<T>[] => {
  const byGroup = new Map<string, T[]>();
  for (const item of items) {
    const id = selectGroupId(item.status);
    byGroup.set(id, [...(byGroup.get(id) ?? []), item]);
  }
  return [...statusOrder, otherGroup]
    .filter((id) => byGroup.has(id))
    .map((id) => ({ id, items: [...(byGroup.get(id) ?? [])].sort(compareByPriority) }));
};
