import { useLingui } from '@lingui/react/macro';
import { Icon } from '@/shared/components/Icon/Icon';
import { selectKindIcon, selectStatusIcon } from '@/shared/utils/selectors';
import { formatTimeLeft } from '@/domains/my-work/utils/formatters';
import type { WorkRow } from '@/domains/my-work/utils/transforms';
import styles from './MyWork.module.scss';

export function MyWorkRow({ row, now }: { row: WorkRow; now: number }) {
  const { t } = useLingui();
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
      {row.holder && left ? <span className={styles.meta}>{t`${left} left`}</span> : null}
      {row.holder && !left ? <span className={styles.expired}>{t`Lease expired`}</span> : null}
    </span>
  );
}
