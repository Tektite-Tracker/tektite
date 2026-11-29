import type { IconName } from '@/shared/components/Icon/icons';

const known = (prefix: string, value: string, names: readonly string[], fallback: IconName): IconName =>
  names.includes(value) ? (`${prefix}-${value}` as IconName) : fallback;

export const selectStatusIcon = (status: string): IconName =>
  known('status', status, ['open', 'active', 'blocked', 'review', 'done', 'dropped'], 'status-open');

export const selectPriorityIcon = (priority: string): IconName =>
  known('priority', priority, ['critical', 'high', 'medium', 'low'], 'priority-medium');

export const selectKindIcon = (kind: string): IconName =>
  known('kind', kind, ['spec', 'plan', 'ticket', 'gap', 'evidence', 'decision'], 'kind-ticket');

export const selectLeaseIcon = (claimed: boolean): IconName => (claimed ? 'lease-claimed' : 'lease-free');
