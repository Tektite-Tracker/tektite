import { useSyncExternalStore } from 'react';
import { parseViews, serializeViews, type View, type ViewScreen, type ViewSearch } from '@/domains/views/utils/parsers';
import { readStorage, writeStorage } from '@/shared/utils/storage';
import { toView, withRename, withView, withoutView } from '@/domains/views/utils/transforms';

const storageKey = 'tektite.views';

type Snapshot = { views: readonly View[]; available: boolean };

let current: Snapshot = { views: [], available: true };
const listeners = new Set<() => void>();

const publish = (next: Snapshot) => {
  current = next;
  listeners.forEach((listener) => listener());
};

export function loadViews() {
  const views = parseViews(readStorage(storageKey));
  current = { views, available: writeStorage(storageKey, serializeViews(views)) };
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey) publish({ ...current, views: parseViews(readStorage(storageKey)) });
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
};

const getSnapshot = () => current;

const commit = (views: readonly View[]) => {
  writeStorage(storageKey, serializeViews(views));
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
