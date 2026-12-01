import { Icon } from '@/shared/components/Icon/Icon';
import { isHumanActor } from '@/shared/utils/api';
import styles from './Actor.module.scss';

export function Actor({ actor }: { actor: string }) {
  const separator = actor.indexOf(':');
  const prefix = separator < 0 ? '' : actor.slice(0, separator + 1);
  const name = separator < 0 ? actor : actor.slice(separator + 1);
  return (
    <span className={styles.actor}>
      <Icon name={isHumanActor(actor) ? 'actor-human' : 'actor-agent'} size="sm" />
      <span>
        <span className={styles.prefix}>{prefix}</span>
        {name}
      </span>
    </span>
  );
}
