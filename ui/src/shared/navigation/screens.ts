import { msg } from '@lingui/core/macro';

export const screens = [
  { to: '/inbox', label: msg`Inbox` },
  { to: '/my-work', label: msg`My work` },
  { to: '/work', label: msg`Work` },
  { to: '/board', label: msg`Board` },
  { to: '/specs', label: msg`Specs` },
  { to: '/evidence', label: msg`Evidence` },
  { to: '/gaps', label: msg`Gaps` },
  { to: '/agents', label: msg`Agents` },
  { to: '/health', label: msg`Health` },
  { to: '/activity', label: msg`Activity` },
  { to: '/policy', label: msg`Policy` },
  { to: '/views', label: msg`Views` },
] as const;

export type ScreenPath = (typeof screens)[number]['to'];
