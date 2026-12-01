import { Trans, useLingui } from '@lingui/react/macro';
import { Icon } from '@/shared/components/Icon/Icon';
import { cx } from '@/shared/utils/dom';
import type { GapRow as Entry } from '@/domains/gaps/utils/transforms';
import { Meta } from '@/shared/components/Meta/Meta';
import { ItemRow } from '@/shared/components/ItemRow/ItemRow';
import styles from './GapRow.module.scss';

export function GapRow({ row }: { row: Entry }) {
  const { t } = useLingui();
  const host = row.host.title;
  const blocked = row.blocks.map((node) => node.title).join(', ');
  return (
    <ItemRow
      lead={
        <Icon
          name={row.kind === 'gap' ? 'kind-gap' : 'status-open'}
          label={row.kind === 'gap' ? t`Gap` : t`Open item`}
        />
      }
      title={row.text}
      titleClassName={cx(row.closed && styles.closed)}
    >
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
    </ItemRow>
  );
}
