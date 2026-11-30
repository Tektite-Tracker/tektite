import { Trans, useLingui } from '@lingui/react/macro';
import { Icon } from '@/shared/components/Icon/Icon';
import { cx } from '@/shared/utils/dom';
import { formatElapsed } from '@/shared/utils/time';
import { formatExitCode } from '@/domains/nodes/utils/formatters';
import type { EvidenceRow as Entry } from '@/domains/evidence/utils/transforms';
import { Row } from '@/shared/components/Row/Row';
import { Text } from '@/shared/components/Text/Text';
import styles from './Evidence.module.scss';

export function EvidenceRow({ row, now }: { row: Entry; now: number }) {
  const { t } = useLingui();
  const { item } = row;
  const code = formatExitCode(item.exit_code);
  const age = formatElapsed(item.at, now);
  const resultClass = row.result === 'passing' ? styles.passing : row.result === 'failing' ? styles.failing : undefined;
  const ticket = row.ticket.title;
  const commit = item.commit;

  return (
    <Row as="span">
      <Icon
        name={row.result === 'passing' ? 'check' : 'close'}
        label={row.result === 'passing' ? t`Passing` : row.result === 'failing' ? t`Failing` : t`Unknown result`}
      />
      <span className={styles.title}>{item.claim || item.title}</span>
      {item.command ? (
        <Text as="code" size="sm" mono>
          {item.command}
        </Text>
      ) : null}
      <span className={cx(styles.meta, resultClass)}>
        <Trans>Exit code {code}</Trans>
      </span>
      {commit ? (
        <Text tone="muted" size="sm">
          {commit}
        </Text>
      ) : null}
      <Text tone="muted" size="sm">
        {ticket}
      </Text>
      {age ? (
        <Text tone="muted" size="sm">
          {age}
        </Text>
      ) : null}
      {row.stale ? (
        <Text tone="warning" size="sm">
          <Trans>Stale</Trans>
        </Text>
      ) : null}
    </Row>
  );
}
