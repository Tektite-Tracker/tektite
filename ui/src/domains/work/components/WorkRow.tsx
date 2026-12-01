import { Trans } from '@lingui/react/macro';
import type { ListItem } from '@/shared/api/generated/types.gen';
import { Actor } from '@/shared/components/Actor/Actor';
import { Badge } from '@/shared/components/Badge/Badge';
import { Icon } from '@/shared/components/Icon/Icon';
import { ItemRow } from '@/shared/components/ItemRow/ItemRow';
import { Meta } from '@/shared/components/Meta/Meta';
import { formatTimeLeft } from '@/shared/utils/time';
import { selectStatusIcon } from '@/domains/nodes/utils/selectors';
import type { Lookup } from '@/domains/work/hooks/useWork';
import { selectPriorityIcon, selectPriorityName } from '@/domains/work/utils/selectors';

type Props = { item: ListItem; lookup: Lookup; now: number };

export function WorkRow({ item, lookup, now }: Props) {
  const priority = selectPriorityName(item.priority);
  const blockers = (item.blocked_by ?? []).map((ref) => lookup.get(ref)?.title ?? ref).join(', ');
  const parent = item.parent ? (lookup.get(item.parent)?.title ?? item.parent) : '';
  const holder = item.claim?.holder ?? '';
  const left = holder ? formatTimeLeft(item.claim.expires_at, now) : '';

  return (
    <ItemRow
      lead={
        <>
          {priority ? <Icon name={selectPriorityIcon(priority)} label={priority} /> : null}
          <Icon name={selectStatusIcon(item.status)} label={item.status} />
        </>
      }
      nodeRef={item.ref}
      title={item.title}
    >
      {(item.labels ?? []).map((label) => (
        <Badge key={label}>{label}</Badge>
      ))}
      <Meta>{parent}</Meta>
      <Meta tone="danger">{blockers ? <Trans>Blocked by {blockers}</Trans> : null}</Meta>
      <Meta>{holder ? <Actor actor={holder} /> : null}</Meta>
      <Meta>{holder && left ? <Trans>{left} left</Trans> : null}</Meta>
      <Meta tone="warning">{holder && !left ? <Trans>Lease expired</Trans> : null}</Meta>
    </ItemRow>
  );
}
