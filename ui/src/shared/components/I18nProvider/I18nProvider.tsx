import { I18nProvider as LinguiProvider } from '@lingui/react';
import type { ReactNode } from 'react';
import { i18n } from '@/shared/i18n/i18n';

export function I18nProvider({ children }: { children: ReactNode }) {
  return <LinguiProvider i18n={i18n}>{children}</LinguiProvider>;
}
