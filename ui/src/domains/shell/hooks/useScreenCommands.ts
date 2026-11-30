import { useLingui } from '@lingui/react/macro';
import { useNavigate } from '@tanstack/react-router';
import { useMemo } from 'react';
import { useRegisterCommands, type Command } from '@/shared/hooks/useCommands';
import { useScreens } from './useScreens';

export function useScreenCommands() {
  const { t } = useLingui();
  const screens = useScreens();
  const navigate = useNavigate();
  const commands = useMemo<Command[]>(
    () =>
      screens.map((screen) => {
        const label = screen.label;
        return {
          id: `screen:${screen.to}`,
          label: t`Go to ${label}`,
          icon: screen.icon,
          keywords: [label],
          run: () => void navigate({ to: screen.to }),
        };
      }),
    [screens, t, navigate],
  );
  useRegisterCommands(commands);
}
