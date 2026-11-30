export const statusOrder = ['active', 'review', 'blocked', 'open', 'done', 'dropped'] as const;
export const closedStatuses: readonly string[] = ['done', 'dropped'];
export const otherGroup = 'other';

const priorityOrder = ['critical', 'high', 'medium', 'low'];

export const selectPriorityName = (priority: unknown): string => (priority === null || priority === undefined ? '' : String(priority).toLowerCase());

export const selectPriorityRank = (priority: unknown): number => {
  const index = priorityOrder.indexOf(selectPriorityName(priority));
  return index === -1 ? priorityOrder.length : index;
};

export const selectGroupId = (status: string): string => ((statusOrder as readonly string[]).includes(status) ? status : otherGroup);
