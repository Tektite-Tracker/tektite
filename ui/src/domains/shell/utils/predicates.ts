export const supportedApiVersion = 'v1';

export const isCompatibleApiVersion = (apiVersion: string) => apiVersion === supportedApiVersion;

type HotkeyEvent = { key: string; metaKey: boolean; ctrlKey: boolean; altKey: boolean; shiftKey: boolean };

export const isPaletteHotkey = (event: HotkeyEvent) =>
  event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey;
