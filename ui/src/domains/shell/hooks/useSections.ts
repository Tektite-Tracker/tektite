import { msg } from '@lingui/core/macro';
import { useLingui } from '@lingui/react/macro';
import { useMemo } from 'react';
import type { IconName } from '@/shared/components/Icon/icons';
import type { ScreenPath } from '@/domains/shell/hooks/useScreens';

const sections = [
  {
    id: 'dashboard',
    icon: 'dashboard',
    label: msg`Dashboard`,
    tabs: [
      { to: '/board', label: msg`Board` },
      { to: '/inbox', label: msg`Needs you` },
      { to: '/my-work', label: msg`My work` },
      { to: '/work', label: msg`All work` },
    ],
  },
  { id: 'activity', icon: 'activity', label: msg`Activity`, tabs: [{ to: '/activity', label: msg`Feed` }] },
  {
    id: 'specs',
    icon: 'specs',
    label: msg`Specs`,
    tabs: [
      { to: '/specs', label: msg`Specs` },
      { to: '/gaps', label: msg`Gaps` },
      { to: '/evidence', label: msg`Evidence` },
    ],
  },
  {
    id: 'settings',
    icon: 'settings',
    label: msg`Settings`,
    tabs: [
      { to: '/settings', label: msg`Preferences` },
      { to: '/agents', label: msg`Agents` },
      { to: '/policy', label: msg`Policy` },
      { to: '/health', label: msg`Health` },
      { to: '/views', label: msg`Views` },
    ],
  },
] as const satisfies ReadonlyArray<{
  id: string;
  icon: IconName;
  label: unknown;
  tabs: ReadonlyArray<{ to: ScreenPath; label: unknown }>;
}>;

export type SectionId = (typeof sections)[number]['id'];

export function useSections() {
  const { i18n } = useLingui();
  return useMemo(
    () =>
      sections.map((section) => ({
        id: section.id,
        icon: section.icon,
        label: i18n._(section.label),
        home: section.tabs[0].to,
        tabs: section.tabs.map((tab) => ({ to: tab.to, label: i18n._(tab.label) })),
      })),
    [i18n],
  );
}
