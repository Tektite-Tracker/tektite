import { Trans, useLingui } from '@lingui/react/macro';
import { VisuallyHidden } from 'react-aria-components';
import { EmptyState } from '@/shared/components/EmptyState/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { SkeletonRows } from '@/shared/components/Skeleton/Skeleton';
import { useNow } from '@/shared/hooks/useNow';
import { AgentCard } from '@/domains/agents/components/AgentCard';
import { useAgents } from '@/domains/agents/hooks/useAgents';
import { selectHasAutomated } from '@/domains/agents/utils/selectors';
import { Stack } from '@/shared/components/Stack/Stack';
import { Text } from '@/shared/components/Text/Text';

const secondMs = 1000;
const setupDocs = 'https://github.com/tektite-tracker/tektite/blob/main/docs/agent-setup.md';

export function AgentsPage() {
  const { t } = useLingui();
  const agents = useAgents();
  const now = useNow(secondMs);

  return (
    <>
      <VisuallyHidden>
        <h1>
          <Trans>Agents</Trans>
        </h1>
      </VisuallyHidden>
      <Text as="p" tone="muted">
        <Trans>
          People and agents that have acted in this repository. A claimed ticket is a lease; when it expires, anyone can
          claim the ticket again.
        </Trans>
      </Text>
      {agents.error ? <ErrorState error={agents.error} onRetry={agents.refetch} /> : null}
      {!agents.error && agents.isPending ? <SkeletonRows /> : null}
      {!agents.error && !agents.isPending && !selectHasAutomated(agents.rows) ? (
        <EmptyState
          title={t`No agent has acted yet`}
          hint={t`An agent gets work by running tektite next and claiming a ticket. Set it up from the documentation.`}
        >
          <a href={setupDocs}>
            <Trans>Agent setup documentation</Trans>
          </a>
        </EmptyState>
      ) : null}
      {!agents.error && agents.rows.length > 0 ? (
        <Stack as="ul" gap={3} aria-label={t`Actors`}>
          {agents.rows.map((row) => (
            <AgentCard key={row.actor} row={row} now={now} />
          ))}
        </Stack>
      ) : null}
    </>
  );
}
