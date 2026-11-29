import { msg } from '@lingui/core/macro';
import type { IconName } from '@/shared/components/Icon/icons';

export const screens = [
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
] as const satisfies ReadonlyArray<{ to: string; icon: IconName; label: unknown }>;

export type ScreenPath = (typeof screens)[number]['to'];
