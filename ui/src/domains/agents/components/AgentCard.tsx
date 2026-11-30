import { Trans, useLingui } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { cx } from '@/shared/utils/dom';
import { formatElapsed } from '@/shared/utils/time';
import { AgentLeases } from '@/domains/agents/components/AgentLeases';
import type { ActorRow } from '@/domains/agents/utils/transforms';
import { Stack } from '@/shared/components/Stack/Stack';
import { Text } from '@/shared/components/Text/Text';
import { Row } from '@/shared/components/Row/Row';
import { Badge } from '@/shared/components/Badge/Badge';
import { Card } from '@/shared/components/Card/Card';
import styles from './AgentCard.module.scss';

export function AgentCard({ row, now }: { row: ActorRow; now: number }) {
  const { t } = useLingui();
  const idle = row.leases.length === 0;
  const last = formatElapsed(row.lastAt, now);

  return (
    <Card as="li" gap={3} aria-label={row.actor}>
      <Row align="baseline">
        <Text as="h2" weight="medium">
          {row.actor}
        </Text>
        <Badge>{row.human ? t`Human` : t`Automated`}</Badge>
        {idle ? (
          <Text tone="muted" size="sm">
            {last ? <Trans>Idle, last active {last} ago</Trans> : <Trans>Idle</Trans>}
          </Text>
        ) : null}
      </Row>
      {idle ? null : (
        <Stack as="section" gap={2} aria-label={t`Leases`}>
          <Text as="h3">
            <Trans>Leases</Trans>
          </Text>
          <Stack as="ul" gap={2}>
            {row.leases.map((lease) => (
              <AgentLeases key={lease.ref} actor={row.actor} lease={lease} now={now} />
            ))}
          </Stack>
        </Stack>
      )}
      {row.released.map((entry) => {
        const by = entry.by;
        const title = entry.title;
        return (
          <Text as="p" key={entry.ref} tone="muted" size="sm">
            <Trans>
              Lease on {title} released by a human ({by})
            </Trans>
          </Text>
        );
      })}
      {row.notes.length > 0 ? (
        <Stack as="section" gap={2} aria-label={t`Recent notes`}>
          <Text as="h3">
            <Trans>Recent notes</Trans>
          </Text>
          <Stack as="ul" gap={2}>
            {row.notes.map((note) => (
              <li key={note.id}>
                {note.body}{' '}
                <Text tone="muted" size="sm">
                  {note.title}
                </Text>
              </li>
            ))}
          </Stack>
        </Stack>
      ) : null}
      {row.evidence.length > 0 ? (
        <Stack as="section" gap={2} aria-label={t`Recent evidence`}>
          <Text as="h3">
            <Trans>Recent evidence</Trans>
          </Text>
          <Stack as="ul" gap={2}>
            {row.evidence.map((entry) => {
              const code = entry.exitCode;
              return (
                <Row as="li" key={entry.ref}>
                  <Link
                    to="/evidence"
                    search={{}}
                    className={cx(code === 0 && styles.passing, code !== null && code !== 0 && styles.failing)}
                  >
                    {entry.claim}
                  </Link>
                  <Text tone="muted" size="sm">
                    {code === null ? t`No result` : code === 0 ? t`Passing` : t`Failing`}
                  </Text>
                </Row>
              );
            })}
          </Stack>
        </Stack>
      ) : null}
    </Card>
  );
}
