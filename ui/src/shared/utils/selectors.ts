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

const normalize = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');

const scoreToken = (token: string, text: string) => {
  const value = normalize(text);
  if (value === token) return 100;
  if (value.startsWith(token)) return 80;
  if (value.split(/[\s\-_/]+/).some((word) => word.startsWith(token))) return 60;
  return value.includes(token) ? 40 : 0;
};

export const selectMatchScore = (query: string, label: string, keywords: readonly string[] = []) => {
  const tokens = normalize(query).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return 1;
  let total = 0;
  for (const token of tokens) {
    const best = Math.max(scoreToken(token, label), ...keywords.map((keyword) => scoreToken(token, keyword) - 10));
    if (best <= 0) return 0;
    total += best;
  }
  return total;
};

export const selectUnmetGates = <T extends { met: boolean }>(gates: readonly T[]) => gates.filter((gate) => !gate.met);
