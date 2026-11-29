import { useSyncExternalStore } from 'react';
import { getSettings, subscribeSettings, updateSettings } from './settingsStore';

export function useSettings() {
  const settings = useSyncExternalStore(subscribeSettings, getSettings);
  return { settings, update: updateSettings };
}
