import { useLingui } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import type { EventItem } from '@/shared/api/generated/types.gen';
import { cx } from '@/shared/utils/dom';
import { isHumanActor } from '@/shared/utils/api';
import { formatElapsed } from '@/shared/utils/time';
import { formatTimestamp } from '@/domains/nodes/utils/formatters';
import styles from './Activity.module.scss';

export function ActivityEntry({ event, now }: { event: EventItem; now: number }) {
  const { t } = useLingui();
  const human = isHumanActor(event.actor);
  const age = formatElapsed(event.at, now);

  return (
    <li className={cx(styles.entry, human ? styles.human : styles.automated)}>
      <span className={styles.actor}>{event.actor}</span>
      <span className={styles.badge}>{human ? t`Human` : t`Automated`}</span>
      <span className={styles.type}>{event.type}</span>
      <Link to="/nodes/$ref" params={{ ref: event.ref }}>
        {event.ref}
      </Link>
      <span className={styles.meta}>{event.kind}</span>
      <time className={styles.meta} dateTime={event.at} title={formatTimestamp(event.at)}>
        {age ? `${age}` : formatTimestamp(event.at)}
      </time>
      {event.commit ? <code className={styles.meta}>{event.commit}</code> : null}
    </li>
  );
}
