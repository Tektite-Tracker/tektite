import { Trans, useLingui } from '@lingui/react/macro';
import { Card } from '@/shared/components/Card/Card';
import { Icon } from '@/shared/components/Icon/Icon';
import type { GateRow } from '@/domains/policy/utils/transforms';
import { Text } from '@/shared/components/Text/Text';

export function GateCard({ row }: { row: GateRow }) {
  const { t } = useLingui();
  const { gate, outcome } = row;
  const kinds = row.kinds.join(', ');
  const labels = row.labels.join(', ');
  const blocks = gate.blocks;
  const missing = outcome?.items.join(', ') ?? '';

  return (
    <Card as="li" gap={1}>
      <Text weight="medium">{gate.name}</Text>
      <Text tone="muted" size="sm">
        <Text as="code" size="sm" mono>
          {gate.rule}
        </Text>
        {kinds ? <Trans>Applies to {kinds}</Trans> : <Trans>Applies to every kind</Trans>}
        {labels ? <Trans>Labels {labels}</Trans> : null}
        {blocks ? <Trans>Blocks {blocks}</Trans> : null}
      </Text>
      {outcome ? (
        <Text tone={outcome.met ? 'success' : 'danger'}>
          <Icon name={outcome.met ? 'check' : 'close'} label={outcome.met ? t`Passes` : t`Fails`} />{' '}
          {outcome.met ? <Trans>Passes for this node</Trans> : outcome.reason}
          {missing ? <Trans> Missing: {missing}</Trans> : null}
        </Text>
      ) : null}
    </Card>
  );
}
