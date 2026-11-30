import { useLingui } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import type { EventItem } from '@/shared/api/generated/types.gen';
import { cx } from '@/shared/utils/dom';
import { isHumanActor } from '@/shared/utils/api';
import { formatElapsed } from '@/shared/utils/time';
import { formatTimestamp } from '@/domains/nodes/utils/formatters';
import { Text } from '@/shared/components/Text/Text';
import { Badge } from '@/shared/components/Badge/Badge';
import styles from './ActivityEntry.module.scss';

export function ActivityEntry({ event, now }: { event: EventItem; now: number }) {
  const { t } = useLingui();
  const human = isHumanActor(event.actor);
  const age = formatElapsed(event.at, now);

  return (
    <li className={cx(styles.entry, human ? styles.human : styles.automated)}>
      <Text weight="medium">{event.actor}</Text>
      <Badge>{human ? t`Human` : t`Automated`}</Badge>
      <Text size="sm" mono>
        {event.type}
      </Text>
      <Link to="/nodes/$ref" params={{ ref: event.ref }}>
        {event.ref}
      </Link>
      <Text tone="muted" size="sm">
        {event.kind}
      </Text>
      <Text as="time" tone="muted" size="sm" dateTime={event.at} title={formatTimestamp(event.at)}>
        {age ? `${age}` : formatTimestamp(event.at)}
      </Text>
      {event.commit ? (
        <Text as="code" tone="muted" size="sm">
          {event.commit}
        </Text>
      ) : null}
    </li>
  );
}
