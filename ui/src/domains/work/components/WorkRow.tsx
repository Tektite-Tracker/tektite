import { Trans } from '@lingui/react/macro';
import type { ListItem } from '@/shared/api/generated/types.gen';
import { Icon } from '@/shared/components/Icon/Icon';
import { formatTimeLeft } from '@/shared/utils/time';
import { selectStatusIcon } from '@/domains/nodes/utils/selectors';
import { selectPriorityIcon } from '@/domains/work/utils/selectors';
import type { Lookup } from '@/domains/work/hooks/useWork';
import { selectPriorityName } from '@/domains/work/utils/selectors';
import { Meta } from '@/shared/components/Meta/Meta';
import { Row } from '@/shared/components/Row/Row';
import { Text } from '@/shared/components/Text/Text';
import { Badge } from '@/shared/components/Badge/Badge';

type Props = { item: ListItem; lookup: Lookup; now: number };

export function WorkRow({ item, lookup, now }: Props) {
  const priority = selectPriorityName(item.priority);
  const blockers = (item.blocked_by ?? []).map((ref) => lookup.get(ref)?.title ?? ref).join(', ');
  const parent = item.parent ? (lookup.get(item.parent)?.title ?? item.parent) : '';
  const holder = item.claim?.holder ?? '';
  const left = holder ? formatTimeLeft(item.claim.expires_at, now) : '';

  return (
    <Row as="span">
      <Icon name={selectStatusIcon(item.status)} label={item.status} />
      {priority ? <Icon name={selectPriorityIcon(priority)} label={priority} /> : null}
      <Text weight="medium" grow>
        {item.title}
      </Text>
      {(item.labels ?? []).map((label) => (
        <Badge key={label}>{label}</Badge>
      ))}
      <Meta>{parent}</Meta>
      <Meta tone="danger">{blockers ? <Trans>Blocked by {blockers}</Trans> : null}</Meta>
      <Meta>
        {holder && left ? (
          <Trans>
            {holder}, {left} left
          </Trans>
        ) : null}
      </Meta>
      <Meta tone="warning">{holder && !left ? <Trans>{holder}, lease expired</Trans> : null}</Meta>
    </Row>
  );
}
