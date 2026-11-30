export type WorkFilters = {
  status?: string;
  priority?: string[];
  kind?: string;
  label?: string[];
  under?: string;
  blocked?: boolean;
  archived?: boolean;
  superseded?: boolean;
};

const statuses = ['active', 'review', 'blocked', 'open', 'done', 'dropped'];
const kinds = ['spec', 'plan', 'ticket', 'gap', 'evidence', 'decision'];
const priorities = ['critical', 'high', 'medium', 'low'];

const text = (value: unknown) => (typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined);
const list = (value: unknown) =>
  (text(value) ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
const flag = (value: unknown) => value === true || value === 'true';

export const parseWorkSearch = (search: Record<string, unknown>): WorkFilters => {
  const status = text(search.status);
  const kind = text(search.kind);
  const priority = list(search.priority).filter((item) => priorities.includes(item));
  const label = list(search.label);
  const under = text(search.under);
  return {
    ...(status && statuses.includes(status) ? { status } : {}),
    ...(kind && kinds.includes(kind) ? { kind } : {}),
    ...(priority.length > 0 ? { priority } : {}),
    ...(label.length > 0 ? { label } : {}),
    ...(under ? { under } : {}),
    ...(flag(search.blocked) ? { blocked: true } : {}),
    ...(flag(search.archived) ? { archived: true } : {}),
    ...(flag(search.superseded) ? { superseded: true } : {}),
  };
};

export const toWorkSearch = (filters: WorkFilters): Record<string, string | boolean | undefined> => ({
  status: filters.status,
  kind: filters.kind,
  priority: filters.priority?.join(','),
  label: filters.label?.join(','),
  under: filters.under,
  blocked: filters.blocked ? true : undefined,
  archived: filters.archived ? true : undefined,
  superseded: filters.superseded ? true : undefined,
});

export const hasFilters = (filters: WorkFilters) => Object.values(filters).some((value) => value !== undefined && (!Array.isArray(value) || value.length > 0));
