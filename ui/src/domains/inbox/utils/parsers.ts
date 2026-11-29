export type InboxFilters = { kind?: string; label?: string[]; under?: string };

const kinds = ['spec', 'plan', 'ticket', 'gap', 'evidence', 'decision'];

const text = (value: unknown) => (typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined);

export const parseInboxSearch = (search: Record<string, unknown>): InboxFilters => {
  const kind = text(search.kind);
  const labels = (text(search.label) ?? '')
    .split(',')
    .map((label) => label.trim())
    .filter(Boolean);
  return {
    ...(kind && kinds.includes(kind) ? { kind } : {}),
    ...(labels.length > 0 ? { label: labels } : {}),
    ...(text(search.under) ? { under: text(search.under) } : {}),
  };
};

export const toInboxSearch = (filters: InboxFilters): Record<string, string | undefined> => ({
  kind: filters.kind,
  label: filters.label?.join(','),
  under: filters.under,
});
