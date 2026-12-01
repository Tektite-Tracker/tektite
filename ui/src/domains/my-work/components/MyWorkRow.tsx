import { Trans } from '@lingui/react/macro';
import { Icon } from '@/shared/components/Icon/Icon';
import { Actor } from '@/shared/components/Actor/Actor';
import { selectKindIcon, selectStatusIcon } from '@/domains/nodes/utils/selectors';
import { formatTimeLeft } from '@/shared/utils/time';
import type { WorkRow } from '@/domains/my-work/utils/transforms';
import { Row } from '@/shared/components/Row/Row';
import { Text } from '@/shared/components/Text/Text';
import { NodeRef } from '@/shared/components/NodeRef/NodeRef';

export function MyWorkRow({ row, now }: { row: WorkRow; now: number }) {
  const left = row.holder ? formatTimeLeft(row.expiresAt, now) : '';
  return (
    <Row as="span">
      <Icon name={selectKindIcon(row.kind)} label={row.kind} />
      <NodeRef nodeRef={row.ref} />
      <Text grow>{row.title}</Text>
      <Row as="span" gap={1}>
        <Icon name={selectStatusIcon(row.status)} size="sm" />
        <Text tone="muted" size="sm">
          {row.status}
        </Text>
      </Row>
      {row.group === 'agents' ? (
        <Text tone="muted" size="sm">
          <Actor actor={row.holder} />
        </Text>
      ) : null}
      {row.holder && left ? (
        <Text tone="muted" size="sm">
          <Trans>{left} left</Trans>
        </Text>
      ) : null}
      {row.holder && !left ? (
        <Text tone="warning" size="sm">
          <Trans>Lease expired</Trans>
        </Text>
      ) : null}
    </Row>
  );
}
