import { useLingui } from '@lingui/react/macro';
import { useMemo } from 'react';
import { useRegisterCommands, type Command } from '@/shared/hooks/useCommands';
import { selectStatusIcon, statusOrder } from '@/domains/nodes/utils/selectors';

type Actions = {
  title: string;
  leased: boolean;
  setStatus: (status: string) => void;
  claim: () => void;
  release: () => void;
};

export function useNodeCommands({ title, leased, setStatus, claim, release }: Actions) {
  const { t } = useLingui();
  const commands = useMemo<Command[]>(
    () => [
      leased
        ? { id: 'node:release', label: t`Release ${title}`, icon: 'lease-free', keywords: [t`lease`], run: release }
        : { id: 'node:claim', label: t`Claim ${title}`, icon: 'lease-claimed', keywords: [t`lease`], run: claim },
      ...statusOrder.map((status) => ({
        id: `node:status-${status}`,
        label: t`Set ${title} to ${status}`,
        icon: selectStatusIcon(status),
        keywords: [t`status`, status],
        run: () => setStatus(status),
      })),
    ],
    [t, title, leased, setStatus, claim, release],
  );
  useRegisterCommands(commands);
}
