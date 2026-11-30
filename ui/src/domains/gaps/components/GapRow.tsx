import { Trans, useLingui } from '@lingui/react/macro';
import { Icon } from '@/shared/components/Icon/Icon';
import { cx } from '@/shared/utils/dom';
import type { GapRow as Entry } from '@/domains/gaps/utils/transforms';
import { Meta } from '@/shared/components/Meta/Meta';
import { Row } from '@/shared/components/Row/Row';
import { Text } from '@/shared/components/Text/Text';
import styles from './GapRow.module.scss';

export function GapRow({ row }: { row: Entry }) {
  const { t } = useLingui();
  const host = row.host.title;
  const blocked = row.blocks.map((node) => node.title).join(', ');
  return (
    <Row as="span">
      <Icon name={row.kind === 'gap' ? 'kind-gap' : 'status-open'} label={row.kind === 'gap' ? t`Gap` : t`Open item`} />
      <Text weight="medium" grow className={cx(row.closed && styles.closed)}>
        {row.text}
      </Text>
      <Meta>{row.kind === 'gap' ? <Trans>Gap</Trans> : <Trans>Open item in {host}</Trans>}</Meta>
      <Meta>
        {blocked ? (
          row.kind === 'gap' ? (
            <Trans>Blocks {blocked}</Trans>
          ) : (
            <Trans>Blocks {blocked} from done</Trans>
          )
        ) : null}
      </Meta>
    </Row>
  );
}
