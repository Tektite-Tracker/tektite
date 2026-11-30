import { Trans, useLingui } from '@lingui/react/macro';
import { Icon } from '@/shared/components/Icon/Icon';
import { cx } from '@/shared/utils/dom';
import type { GateRow } from '@/domains/policy/utils/transforms';
import styles from './Policy.module.scss';

export function GateCard({ row }: { row: GateRow }) {
  const { t } = useLingui();
  const { gate, outcome } = row;
  const kinds = row.kinds.join(', ');
  const labels = row.labels.join(', ');
  const blocks = gate.blocks;
  const missing = outcome?.items.join(', ') ?? '';

  return (
    <li className={styles.gate}>
      <span className={styles.name}>{gate.name}</span>
      <span className={styles.meta}>
        <code className={styles.code}>{gate.rule}</code>
        {kinds ? <Trans>Applies to {kinds}</Trans> : <Trans>Applies to every kind</Trans>}
        {labels ? <Trans>Labels {labels}</Trans> : null}
        {blocks ? <Trans>Blocks {blocks}</Trans> : null}
      </span>
      {outcome ? (
        <span className={cx(outcome.met ? styles.pass : styles.fail)}>
          <Icon name={outcome.met ? 'check' : 'close'} label={outcome.met ? t`Passes` : t`Fails`} />{' '}
          {outcome.met ? <Trans>Passes for this node</Trans> : outcome.reason}
          {missing ? <Trans> Missing: {missing}</Trans> : null}
        </span>
      ) : null}
    </li>
  );
}
