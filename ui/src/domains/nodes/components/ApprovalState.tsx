import { Trans, useLingui } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import type { ApprovalState as State } from '@/domains/nodes/utils/selectors';
import { formatTimestamp } from '@/domains/nodes/utils/formatters';
import { Stack } from '@/shared/components/Stack/Stack';
import { Text } from '@/shared/components/Text/Text';
import styles from './ApprovalState.module.scss';

type Held = { ref: string; title: string };

type Props = { state: State; held: readonly Held[] };

function Heldback({ held }: { held: readonly Held[] }) {
  const { t } = useLingui();
  return held.length === 0 ? null : (
    <Stack as="ul" gap={1} aria-label={t`Held back`}>
      {held.map((ticket) => (
        <li key={ticket.ref}>
          <Link to="/nodes/$ref" params={{ ref: ticket.ref }}>
            {ticket.title}
          </Link>
        </li>
      ))}
    </Stack>
  );
}

export function ApprovalState({ state, held }: Props) {
  const approval = state.approval;
  const when = approval ? formatTimestamp(approval.at) : '';
  const actor = approval?.actor ?? '';
  const revision = approval?.revision ?? 0;
  return state.approved && approval ? (
    <Text as="p" tone="success" role="status">
      <Trans>
        Approved by {actor} at revision {revision} on {when}
      </Trans>
    </Text>
  ) : (
    <div role="status" className={styles.pending}>
      {state.voided && approval ? (
        <p>
          <Trans>The approval at revision {revision} no longer applies.</Trans>
        </p>
      ) : null}
      <p>
        <Trans>Awaiting approval. These tickets are held back:</Trans>
      </p>
      <Heldback held={held} />
    </div>
  );
}
