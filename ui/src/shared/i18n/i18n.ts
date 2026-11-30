import { i18n } from '@lingui/core';

export const locales = ['en', 'es'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

const catalogs = import.meta.glob<{ messages: Record<string, string> }>('./locales/*.po');

export async function activateLocale(locale: Locale) {
  const load = catalogs[`./locales/${locale}.po`];
  if (!load) throw new Error(`no catalog for locale ${locale}`);
  const { messages } = await load();
  i18n.load(locale, messages);
  i18n.activate(locale);
}

export { i18n };
