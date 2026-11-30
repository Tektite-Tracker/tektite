import { useLingui } from '@lingui/react/macro';
import { useMemo } from 'react';
import { useRegisterCommands, type Command } from '@/shared/hooks/useCommands';

export function useCreateNodeCommands(create: (kind: 'plan' | 'ticket') => void) {
  const { t } = useLingui();
  const commands = useMemo<Command[]>(
    () => [
      { id: 'create:plan', label: t`New plan`, icon: 'plus', keywords: [t`create`, t`add`], run: () => create('plan') },
      {
        id: 'create:ticket',
        label: t`New ticket`,
        icon: 'plus',
        keywords: [t`create`, t`add`],
        run: () => create('ticket'),
      },
    ],
    [t, create],
  );
  useRegisterCommands(commands);
}
