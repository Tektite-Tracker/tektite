import { useLingui } from '@lingui/react/macro';
import { useNavigate } from '@tanstack/react-router';
import { useMemo } from 'react';
import { useRegisterCommands } from '@/shared/commands/useCommands';
import type { Command } from '@/shared/commands/types';
import { screens } from './screens';

export function useScreenCommands() {
  const { t, i18n } = useLingui();
  const navigate = useNavigate();
  const commands = useMemo<Command[]>(
    () =>
      screens.map((screen) => {
        const label = i18n._(screen.label);
        return { id: `screen:${screen.to}`, label: t`Go to ${label}`, icon: screen.icon, keywords: [label], run: () => void navigate({ to: screen.to }) };
      }),
    [i18n, t, navigate],
  );
  useRegisterCommands(commands);
}
