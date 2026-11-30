import { useLingui } from '@lingui/react/macro';
import { useMemo } from 'react';
import { useRegisterCommands } from '@/shared/hooks/useCommands';
import type { Command } from '@/shared/hooks/useCommands';
import { updateSettings } from './useSettings';

export function useSettingsCommands(openSettings: () => void) {
  const { t } = useLingui();
  const commands = useMemo<Command[]>(
    () => [
      { id: 'settings:open', label: t`Open settings`, icon: 'settings', keywords: [t`Preferences`], run: openSettings },
      {
        id: 'settings:theme-system',
        label: t`Theme: system`,
        icon: 'settings',
        keywords: [t`appearance`],
        run: () => updateSettings({ theme: 'system' }),
      },
      {
        id: 'settings:theme-light',
        label: t`Theme: light`,
        icon: 'settings',
        keywords: [t`appearance`],
        run: () => updateSettings({ theme: 'light' }),
      },
      {
        id: 'settings:theme-dark',
        label: t`Theme: dark`,
        icon: 'settings',
        keywords: [t`appearance`],
        run: () => updateSettings({ theme: 'dark' }),
      },
      {
        id: 'settings:locale-en',
        label: t`Language: English`,
        icon: 'settings',
        keywords: ['idioma', 'language'],
        run: () => updateSettings({ locale: 'en' }),
      },
      {
        id: 'settings:locale-es',
        label: t`Language: Spanish`,
        icon: 'settings',
        keywords: ['idioma', 'language', 'español'],
        run: () => updateSettings({ locale: 'es' }),
      },
    ],
    [t, openSettings],
  );
  useRegisterCommands(commands);
}
