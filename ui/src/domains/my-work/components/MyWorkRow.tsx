import { Trans } from '@lingui/react/macro';
import { Actor } from '@/shared/components/Actor/Actor';
import { Icon } from '@/shared/components/Icon/Icon';
import { ItemRow } from '@/shared/components/ItemRow/ItemRow';
import { Meta } from '@/shared/components/Meta/Meta';
import { Status } from '@/shared/components/Status/Status';
import { formatTimeLeft } from '@/shared/utils/time';
import { selectKindIcon, selectStatusIcon } from '@/domains/nodes/utils/selectors';
import type { WorkRow } from '@/domains/my-work/utils/transforms';

export function MyWorkRow({ row, now }: { row: WorkRow; now: number }) {
  const left = row.holder ? formatTimeLeft(row.expiresAt, now) : '';
  return (
    <ItemRow lead={<Icon name={selectKindIcon(row.kind)} label={row.kind} />} nodeRef={row.ref} title={row.title}>
      <Status icon={selectStatusIcon(row.status)} label={row.status} />
      <Meta>{row.group === 'agents' ? <Actor actor={row.holder} /> : null}</Meta>
      <Meta>{row.holder && left ? <Trans>{left} left</Trans> : null}</Meta>
      <Meta tone="warning">{row.holder && !left ? <Trans>Lease expired</Trans> : null}</Meta>
    </ItemRow>
  );
}
