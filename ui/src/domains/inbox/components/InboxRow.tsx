import { Trans } from '@lingui/react/macro';
import { useQuery } from '@tanstack/react-query';
import { explainPolicyOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import type { ListItem } from '@/shared/api/generated/types.gen';
import { Icon } from '@/shared/components/Icon/Icon';
import { selectKindIcon, selectStatusIcon } from '@/domains/nodes/utils/selectors';
import { formatWaiting } from '@/domains/inbox/utils/formatters';
import { selectUnmetGateNames } from '@/domains/inbox/utils/selectors';
import type { Need } from '@/domains/inbox/utils/transforms';
import styles from './Inbox.module.scss';

function FailingGates({ nodeRef }: { nodeRef: string }) {
  const policy = useQuery(explainPolicyOptions({ path: { ref: nodeRef } }));
  const names = selectUnmetGateNames(policy.data?.gates).join(', ');
  return names ? (
    <span className={styles.gates}>
      <Trans>Fails: {names}</Trans>
    </span>
  ) : null;
}

type Props = { item: ListItem; need: Need; now: number };

export function InboxRow({ item, need, now }: Props) {
  const waited = formatWaiting(item.waiting_since, now);
  return (
    <span className={styles.row}>
      <Icon name={selectKindIcon(item.kind)} label={item.kind} />
      <span className={styles.title}>{item.title}</span>
      {need === 'override' ? <FailingGates nodeRef={item.ref} /> : null}
      <span className={styles.meta}>
        <Icon name={selectStatusIcon(item.status)} />
        {item.status}
      </span>
      {item.parent ? <span className={styles.meta}>{item.parent}</span> : null}
      {waited ? (
        <span className={styles.meta}>
          <Trans>waiting {waited}</Trans>
        </span>
      ) : null}
    </span>
  );
}
