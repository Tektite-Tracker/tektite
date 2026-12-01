import { Trans } from '@lingui/react/macro';
import { useQuery } from '@tanstack/react-query';
import { explainPolicyOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import type { ListItem } from '@/shared/api/generated/types.gen';
import { Icon } from '@/shared/components/Icon/Icon';
import { formatElapsed } from '@/shared/utils/time';
import { selectKindIcon, selectStatusIcon } from '@/domains/nodes/utils/selectors';
import { selectUnmetGateNames } from '@/domains/inbox/utils/selectors';
import type { Need } from '@/domains/inbox/utils/transforms';
import { Meta } from '@/shared/components/Meta/Meta';
import { ItemRow } from '@/shared/components/ItemRow/ItemRow';
import { Status } from '@/shared/components/Status/Status';

function FailingGates({ nodeRef }: { nodeRef: string }) {
  const policy = useQuery(explainPolicyOptions({ path: { ref: nodeRef } }));
  const names = selectUnmetGateNames(policy.data?.gates).join(', ');
  return names ? (
    <Meta tone="danger">
      <Trans>Fails: {names}</Trans>
    </Meta>
  ) : null;
}

type Props = { item: ListItem; need: Need; now: number };

export function InboxRow({ item, need, now }: Props) {
  const waited = formatElapsed(item.waiting_since, now);
  return (
    <ItemRow lead={<Icon name={selectKindIcon(item.kind)} label={item.kind} />} nodeRef={item.ref} title={item.title}>
      {need === 'override' ? <FailingGates nodeRef={item.ref} /> : null}
      <Status icon={selectStatusIcon(item.status)} label={item.status} />
      <Meta>{item.parent}</Meta>
      <Meta>{waited ? <Trans>waiting {waited}</Trans> : null}</Meta>
    </ItemRow>
  );
}
