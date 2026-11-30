import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import type { ListItem } from '@/shared/api/generated/types.gen';
import { Icon } from '@/shared/components/Icon/Icon';
import { SpecProgress } from '@/domains/specs/components/SpecProgress';
import { selectStatusIcon } from '@/domains/nodes/utils/selectors';
import type { SpecRollup } from '@/domains/specs/utils/transforms';
import { Row } from '@/shared/components/Row/Row';
import { Text } from '@/shared/components/Text/Text';

export function SpecRow({ rollup }: { rollup: SpecRollup<ListItem> }) {
  const { spec, openGaps, awaiting } = rollup;
  return (
    <Row as="li">
      <Icon name={selectStatusIcon(spec.status)} label={spec.status} />
      <Text weight="medium" grow>
        <Link to="/specs/$ref" params={{ ref: spec.ref }}>
          {spec.title}
        </Link>
      </Text>
      <Text tone="muted" size="sm">
        <SpecProgress progress={rollup.progress} />
      </Text>
      <Text tone={openGaps > 0 ? 'warning' : 'muted'} size="sm">
        <Trans>{openGaps} open gaps</Trans>
      </Text>
      <Text tone={awaiting > 0 ? 'warning' : 'muted'} size="sm">
        <Trans>{awaiting} awaiting approval</Trans>
      </Text>
    </Row>
  );
}
