export const boardStatuses = ['open', 'active', 'blocked', 'review', 'done'] as const;
export const droppedStatus = 'dropped';
export const otherColumn = 'other';

export const selectIsMovable = (column: string): boolean => column !== otherColumn;

export const selectMoveTargets = (current: string, showDropped: boolean): string[] =>
  [...boardStatuses, ...(showDropped ? [droppedStatus] : [])].filter((status) => status !== current);
