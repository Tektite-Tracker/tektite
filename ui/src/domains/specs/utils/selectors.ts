import { statusOrder } from '@/domains/nodes/utils/selectors';

export type Progress = { done: number; total: number; none: boolean };

export const selectProgress = (statuses: readonly string[]): Progress => {
  const counted = statuses.filter((status) => status !== 'dropped');
  const done = counted.filter((status) => status === 'done').length;
  return { done, total: counted.length, none: statuses.length === 0 };
};

export const selectStatusCounts = (statuses: readonly string[]): ReadonlyArray<{ status: string; count: number }> =>
  statusOrder
    .map((status) => ({ status: status as string, count: statuses.filter((value) => value === status).length }))
    .filter((entry) => entry.count > 0);
