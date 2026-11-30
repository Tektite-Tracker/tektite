import { Trans } from '@lingui/react/macro';
import { Icon } from '@/shared/components/Icon/Icon';
import { selectKindIcon, selectStatusIcon } from '@/domains/nodes/utils/selectors';
import { formatTimeLeft } from '@/shared/utils/time';
import type { WorkRow } from '@/domains/my-work/utils/transforms';
import styles from './MyWork.module.scss';

export function MyWorkRow({ row, now }: { row: WorkRow; now: number }) {
  const left = row.holder ? formatTimeLeft(row.expiresAt, now) : '';
  return (
    <span className={styles.row}>
      <Icon name={selectKindIcon(row.kind)} label={row.kind} />
      <span className={styles.title}>{row.title}</span>
      <span className={styles.meta}>
        <Icon name={selectStatusIcon(row.status)} />
        {row.status}
      </span>
      {row.group === 'agents' ? <span className={styles.meta}>{row.holder}</span> : null}
      {row.holder && left ? (
        <span className={styles.meta}>
          <Trans>{left} left</Trans>
        </span>
      ) : null}
      {row.holder && !left ? (
        <span className={styles.expired}>
          <Trans>Lease expired</Trans>
        </span>
      ) : null}
    </span>
  );
}
