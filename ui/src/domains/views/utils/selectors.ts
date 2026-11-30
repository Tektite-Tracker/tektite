import type { View, ViewScreen } from './parsers';

export const screenPaths = { work: '/work', board: '/board', inbox: '/inbox' } as const satisfies Record<
  ViewScreen,
  string
>;

export const selectAddress = (view: Pick<View, 'screen' | 'search'>, origin: string): string => {
  const query = new URLSearchParams(Object.entries(view.search).map(([key, value]) => [key, String(value)])).toString();
  return `${origin}${screenPaths[view.screen]}${query ? `?${query}` : ''}`;
};

export const selectFilterSummary = (search: View['search']): string =>
  Object.entries(search)
    .map(([key, value]) => (value === true ? key : `${key}: ${String(value)}`))
    .join(', ');
