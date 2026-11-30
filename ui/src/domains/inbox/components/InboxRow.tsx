import { Trans } from '@lingui/react/macro';
import { useQuery } from '@tanstack/react-query';
import { explainPolicyOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import type { ListItem } from '@/shared/api/generated/types.gen';
import { Icon } from '@/shared/components/Icon/Icon';
import { formatElapsed } from '@/shared/utils/time';
import { selectKindIcon, selectStatusIcon } from '@/domains/nodes/utils/selectors';
import { selectUnmetGateNames } from '@/domains/inbox/utils/selectors';
import type { Need } from '@/domains/inbox/utils/transforms';
import { Row } from '@/shared/components/Row/Row';
import { Text } from '@/shared/components/Text/Text';

function FailingGates({ nodeRef }: { nodeRef: string }) {
  const policy = useQuery(explainPolicyOptions({ path: { ref: nodeRef } }));
  const names = selectUnmetGateNames(policy.data?.gates).join(', ');
  return names ? (
    <Text tone="danger" size="sm">
      <Trans>Fails: {names}</Trans>
    </Text>
  ) : null;
}

type Props = { item: ListItem; need: Need; now: number };

export function InboxRow({ item, need, now }: Props) {
  const waited = formatElapsed(item.waiting_since, now);
  return (
    <Row as="span">
      <Icon name={selectKindIcon(item.kind)} label={item.kind} />
      <Text weight="medium" grow>
        {item.title}
      </Text>
      {need === 'override' ? <FailingGates nodeRef={item.ref} /> : null}
      <Text tone="muted" size="sm">
        <Icon name={selectStatusIcon(item.status)} />
        {item.status}
      </Text>
      {item.parent ? (
        <Text tone="muted" size="sm">
          {item.parent}
        </Text>
      ) : null}
      {waited ? (
        <Text tone="muted" size="sm">
          <Trans>waiting {waited}</Trans>
        </Text>
      ) : null}
    </Row>
  );
}
