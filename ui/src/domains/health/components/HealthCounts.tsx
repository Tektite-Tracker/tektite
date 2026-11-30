import { Trans, useLingui } from '@lingui/react/macro';
import type { Counts } from '@/domains/health/utils/transforms';
import { Card } from '@/shared/components/Card/Card';
import { Row } from '@/shared/components/Row/Row';
import { Text } from '@/shared/components/Text/Text';

export function HealthCounts({ counts }: { counts: Counts }) {
  const { t } = useLingui();
  return (
    <Row as="ul" gap={4} aria-label={t`Counts`}>
      <Card as="li" gap={1}>
        <Text size="lg" weight="medium" tone="danger">
          {counts.error}
        </Text>
        <Trans>Errors</Trans>
      </Card>
      <Card as="li" gap={1}>
        <Text size="lg" weight="medium" tone="warning">
          {counts.warning}
        </Text>
        <Trans>Warnings</Trans>
      </Card>
      <Card as="li" gap={1}>
        <Text size="lg" weight="medium" tone="muted">
          {counts.note}
        </Text>
        <Trans>Notes</Trans>
      </Card>
    </Row>
  );
}
