import { Trans, useLingui } from '@lingui/react/macro';
import { useMutation } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { releaseMutation } from '@/shared/api/generated/@tanstack/react-query.gen';
import { Button } from '@/shared/components/Button/Button';
import { useSession } from '@/shared/hooks/useSession';
import { formatElapsed, formatTimeLeft } from '@/shared/utils/time';
import { PromptDialog } from '@/domains/nodes/components/PromptDialog';
import { selectIsExpired } from '@/domains/agents/utils/selectors';
import type { Lease } from '@/domains/agents/utils/transforms';
import { Text } from '@/shared/components/Text/Text';
import styles from './AgentLeases.module.scss';

type Props = { actor: string; lease: Lease; now: number };

function ForceRelease({ actor, lease }: { actor: string; lease: Lease }) {
  const { t } = useLingui();
  const session = useSession();
  const release = useMutation(releaseMutation());
  const ticket = lease.title;
  const reason = t`Only a human session can do this`;

  return (
    <>
      <PromptDialog
        trigger={
          <Button isDisabled={!session.isHuman} aria-label={t`Force release ${ticket}`}>
            <Trans>Force release</Trans>
          </Button>
        }
        title={t`Force release`}
        intro={
          <p>
            <Trans>
              Release the lease of {actor} on {ticket}?
            </Trans>
          </p>
        }
        fieldLabel={t`Reason`}
        submitLabel={t`Force release`}
        pending={release.isPending}
        error={release.error}
        onSubmit={(why, close) =>
          release.mutate({ path: { ref: lease.ref }, body: { force: true, reason: why } }, { onSuccess: close })
        }
      />
      {session.isHuman ? null : (
        <Text tone="muted" size="sm">
          {reason}
        </Text>
      )}
    </>
  );
}

export function AgentLeases({ actor, lease, now }: Props) {
  const { t } = useLingui();
  const expired = selectIsExpired(lease.expiresAt, now);
  const left = formatTimeLeft(lease.expiresAt, now);
  const since = formatElapsed(lease.startedAt, now);
  return (
    <li className={styles.item}>
      <Link to="/nodes/$ref" params={{ ref: lease.ref }}>
        {lease.title}
      </Link>
      {expired ? (
        <Text tone="warning" size="sm" title={t`The lease ran out, so anyone can claim this ticket`}>
          <Trans>Lease expired</Trans>
        </Text>
      ) : (
        <>
          <Text tone="muted" size="sm">
            <Trans>{left} left</Trans>
          </Text>
          <Text tone="muted" size="sm">
            <Trans>claimed {since} ago</Trans>
          </Text>
          <ForceRelease actor={actor} lease={lease} />
        </>
      )}
    </li>
  );
}
