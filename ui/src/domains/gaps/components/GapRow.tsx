import { Trans, useLingui } from '@lingui/react/macro';
import { Icon } from '@/shared/components/Icon/Icon';
import { cx } from '@/shared/utils/dom';
import type { GapRow as Row } from '@/domains/gaps/utils/transforms';
import styles from './Gaps.module.scss';

export function GapRow({ row }: { row: Row }) {
  const { t } = useLingui();
  const host = row.host.title;
  const blocked = row.blocks.map((node) => node.title).join(', ');
  return (
    <span className={styles.row}>
      <Icon name={row.kind === 'gap' ? 'kind-gap' : 'status-open'} label={row.kind === 'gap' ? t`Gap` : t`Open item`} />
      <span className={cx(styles.title, row.closed && styles.closed)}>{row.text}</span>
      <span className={styles.meta}>
        {row.kind === 'gap' ? <Trans>Gap</Trans> : <Trans>Open item in {host}</Trans>}
      </span>
      {blocked ? (
        <span className={styles.meta}>
          {row.kind === 'gap' ? <Trans>Blocks {blocked}</Trans> : <Trans>Blocks {blocked} from done</Trans>}
        </span>
      ) : null}
    </span>
  );
}
