import { Trans } from '@lingui/react/macro';
import type { ListItem } from '@/shared/api/generated/types.gen';
import { Icon } from '@/shared/components/Icon/Icon';
import { formatTimeLeft } from '@/shared/utils/time';
import { selectStatusIcon } from '@/domains/nodes/utils/selectors';
import { selectPriorityIcon } from '@/domains/work/utils/selectors';
import type { Lookup } from '@/domains/work/hooks/useWork';
import { selectPriorityName } from '@/domains/work/utils/selectors';
import styles from './Work.module.scss';

type Props = { item: ListItem; lookup: Lookup; now: number };

export function WorkRow({ item, lookup, now }: Props) {
  const priority = selectPriorityName(item.priority);
  const blockers = (item.blocked_by ?? []).map((ref) => lookup.get(ref)?.title ?? ref).join(', ');
  const parent = item.parent ? (lookup.get(item.parent)?.title ?? item.parent) : '';
  const holder = item.claim?.holder ?? '';
  const left = holder ? formatTimeLeft(item.claim.expires_at, now) : '';

  return (
    <span className={styles.row}>
      <Icon name={selectStatusIcon(item.status)} label={item.status} />
      {priority ? <Icon name={selectPriorityIcon(priority)} label={priority} /> : null}
      <span className={styles.title}>{item.title}</span>
      {(item.labels ?? []).map((label) => (
        <span key={label} className={styles.label}>
          {label}
        </span>
      ))}
      {parent ? <span className={styles.meta}>{parent}</span> : null}
      {blockers ? (
        <span className={styles.blocker}>
          <Trans>Blocked by {blockers}</Trans>
        </span>
      ) : null}
      {holder && left ? (
        <span className={styles.meta}>
          <Trans>
            {holder}, {left} left
          </Trans>
        </span>
      ) : null}
      {holder && !left ? (
        <span className={styles.expired}>
          <Trans>{holder}, lease expired</Trans>
        </span>
      ) : null}
    </span>
  );
}
