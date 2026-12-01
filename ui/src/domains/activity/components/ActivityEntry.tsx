import { useLingui } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import type { EventItem } from '@/shared/api/generated/types.gen';
import { Icon } from '@/shared/components/Icon/Icon';
import { Actor } from '@/shared/components/Actor/Actor';
import { isHumanActor } from '@/shared/utils/api';
import { formatElapsed } from '@/shared/utils/time';
import { formatTimestamp } from '@/domains/nodes/utils/formatters';
import { Text } from '@/shared/components/Text/Text';
import styles from './ActivityEntry.module.scss';

export function ActivityEntry({ event, now }: { event: EventItem; now: number }) {
  const { t } = useLingui();
  const human = isHumanActor(event.actor);
  const age = formatElapsed(event.at, now);

  return (
    <li className={styles.entry}>
      <Icon name={human ? 'my-work' : 'agents'} label={human ? t`Human` : t`Automated`} />
      <span className={styles.what}>
        <Text weight="medium">
          <Actor actor={event.actor} />
        </Text>
        <Text tone="muted">{event.type}</Text>
        <Link to="/nodes/$ref" params={{ ref: event.ref }}>
          {event.ref}
        </Link>
        <Text tone="muted" size="sm">
          {event.kind}
        </Text>
      </span>
      {event.commit ? (
        <Text as="code" tone="muted" size="xs">
          {event.commit}
        </Text>
      ) : null}
      <Text as="time" tone="muted" size="sm" dateTime={event.at} title={formatTimestamp(event.at)}>
        {age ? `${age}` : formatTimestamp(event.at)}
      </Text>
    </li>
  );
}
