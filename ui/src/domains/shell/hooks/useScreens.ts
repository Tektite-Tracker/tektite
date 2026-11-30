import { msg } from '@lingui/core/macro';
import { useLingui } from '@lingui/react/macro';
import { useMemo } from 'react';
import type { IconName } from '@/shared/components/Icon/icons';

const screens = [
  { to: '/inbox', icon: 'inbox', label: msg`Inbox` },
  { to: '/my-work', icon: 'my-work', label: msg`My work` },
  { to: '/work', icon: 'work', label: msg`Work` },
  { to: '/board', icon: 'board', label: msg`Board` },
  { to: '/specs', icon: 'specs', label: msg`Specs` },
  { to: '/evidence', icon: 'evidence', label: msg`Evidence` },
  { to: '/gaps', icon: 'gaps', label: msg`Gaps` },
  { to: '/agents', icon: 'agents', label: msg`Agents` },
  { to: '/health', icon: 'health', label: msg`Health` },
  { to: '/activity', icon: 'activity', label: msg`Activity` },
  { to: '/policy', icon: 'policy', label: msg`Policy` },
  { to: '/views', icon: 'views', label: msg`Views` },
  { to: '/settings', icon: 'settings', label: msg`Settings` },
] as const satisfies ReadonlyArray<{ to: string; icon: IconName; label: unknown }>;

export type ScreenPath = (typeof screens)[number]['to'];

export function useScreens() {
  const { i18n } = useLingui();
  return useMemo(
    () => screens.map((screen) => ({ to: screen.to, icon: screen.icon, label: i18n._(screen.label) })),
    [i18n],
  );
}
