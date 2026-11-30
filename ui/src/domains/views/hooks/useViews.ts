import { useSyncExternalStore } from 'react';
import { parseViews, serializeViews, type View, type ViewScreen, type ViewSearch } from '@/domains/views/utils/parsers';
import { toView, withRename, withView, withoutView } from '@/domains/views/utils/transforms';

const storageKey = 'tektite.views';
const probeKey = 'tektite.views.probe';

const read = (): string | null => {
  try {
    return window.localStorage.getItem(storageKey);
  } catch {
    return null;
  }
};

const probe = (): boolean => {
  try {
    window.localStorage.setItem(probeKey, '1');
    window.localStorage.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
};

const write = (views: readonly View[]) => {
  try {
    window.localStorage.setItem(storageKey, serializeViews(views));
  } catch {
    return;
  }
};

type Snapshot = { views: readonly View[]; available: boolean };

let current: Snapshot = { views: [], available: true };
const listeners = new Set<() => void>();

const publish = (next: Snapshot) => {
  current = next;
  listeners.forEach((listener) => listener());
};

export function loadViews() {
  current = { views: parseViews(read()), available: probe() };
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey) publish({ ...current, views: parseViews(read()) });
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
};

const getSnapshot = () => current;

const commit = (views: readonly View[]) => {
  write(views);
  publish({ ...current, views });
};

export const saveView = (name: string, screen: ViewScreen, search: ViewSearch) =>
  commit(withView(current.views, toView(crypto.randomUUID(), name, screen, search)));

export const renameView = (id: string, name: string) => commit(withRename(current.views, id, name));

export const deleteView = (id: string) => commit(withoutView(current.views, id));

export function useViews() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot);
  return {
    views: snapshot.views,
    available: snapshot.available,
    save: saveView,
    rename: renameView,
    remove: deleteView,
  };
}
