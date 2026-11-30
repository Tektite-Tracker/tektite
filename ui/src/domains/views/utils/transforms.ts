import type { View, ViewScreen, ViewSearch } from './parsers';

export const withView = (views: readonly View[], view: View): View[] => [...views, view];

export const withRename = (views: readonly View[], id: string, name: string): View[] =>
  views.map((view) => (view.id === id ? { ...view, name } : view));

export const withoutView = (views: readonly View[], id: string): View[] => views.filter((view) => view.id !== id);

export const toView = (id: string, name: string, screen: ViewScreen, search: ViewSearch): View => ({
  id,
  name,
  screen,
  search,
});
