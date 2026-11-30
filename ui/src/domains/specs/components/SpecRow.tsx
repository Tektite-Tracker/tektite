import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import type { ListItem } from '@/shared/api/generated/types.gen';
import { Icon } from '@/shared/components/Icon/Icon';
import { SpecProgress } from '@/domains/specs/components/SpecProgress';
import { selectStatusIcon } from '@/domains/nodes/utils/selectors';
import type { SpecRollup } from '@/domains/specs/utils/transforms';
import { Badge } from '@/shared/components/Badge/Badge';
import { Card } from '@/shared/components/Card/Card';
import { Row } from '@/shared/components/Row/Row';
import { Text } from '@/shared/components/Text/Text';
import styles from './SpecRow.module.scss';

export function SpecRow({ rollup }: { rollup: SpecRollup<ListItem> }) {
  const { spec, openGaps, awaiting, progress } = rollup;
  return (
    <Card as="li" gap={3}>
      <Row>
        <Icon name={selectStatusIcon(spec.status)} label={spec.status} />
        <Text weight="medium" size="lg" grow>
          <Link to="/specs/$ref" params={{ ref: spec.ref }}>
            {spec.title}
          </Link>
        </Text>
      </Row>
      <progress className={styles.bar} value={progress.done} max={Math.max(progress.total, 1)} aria-hidden />
      <Row>
        <Text tone="muted" size="sm" grow>
          <SpecProgress progress={progress} />
        </Text>
        {openGaps > 0 ? (
          <Badge>
            <Trans>{openGaps} open gaps</Trans>
          </Badge>
        ) : null}
        {awaiting > 0 ? (
          <Badge>
            <Trans>{awaiting} awaiting approval</Trans>
          </Badge>
        ) : null}
      </Row>
    </Card>
  );
}
