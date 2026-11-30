import { selectPriorityRank } from './selectors';

export const compareByPriority = (a: { priority: unknown; title: string }, b: { priority: unknown; title: string }) =>
  selectPriorityRank(a.priority) - selectPriorityRank(b.priority) || a.title.localeCompare(b.title);
