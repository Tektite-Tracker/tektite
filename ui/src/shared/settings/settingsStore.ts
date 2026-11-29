import { activateLocale } from '@/shared/i18n/i18n';
import { defaultSettings, parseSettings, type Settings } from '@/shared/utils/parsers';

const storageKey = 'tektite.settings';

const read = () => {
  try {
    return window.localStorage.getItem(storageKey);
  } catch {
    return null;
  }
};

const write = (settings: Settings) => {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(settings));
  } catch {
    return;
  }
};

let current: Settings = defaultSettings;
const listeners = new Set<() => void>();

const applyToDocument = (settings: Settings) => {
  const root = document.documentElement;
  if (settings.theme === 'system') root.removeAttribute('data-theme');
  else root.dataset.theme = settings.theme;
  root.dataset.density = settings.density;
  root.lang = settings.locale;
};

export const getSettings = () => current;

export const subscribeSettings = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export async function loadSettings() {
  current = parseSettings(read());
  applyToDocument(current);
  await activateLocale(current.locale);
}

export function updateSettings(patch: Partial<Settings>) {
  const previous = current;
  current = { ...current, ...patch };
  write(current);
  applyToDocument(current);
  if (current.locale !== previous.locale) void activateLocale(current.locale);
  listeners.forEach((listener) => listener());
}
