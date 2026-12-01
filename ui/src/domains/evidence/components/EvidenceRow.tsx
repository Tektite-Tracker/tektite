import { Trans, useLingui } from '@lingui/react/macro';
import { Icon } from '@/shared/components/Icon/Icon';
import { formatElapsed } from '@/shared/utils/time';
import { formatExitCode } from '@/domains/nodes/utils/formatters';
import { selectResultIcon, selectResultTone } from '@/domains/evidence/utils/selectors';
import type { EvidenceRow as Entry } from '@/domains/evidence/utils/transforms';
import { Meta } from '@/shared/components/Meta/Meta';
import { ItemRow } from '@/shared/components/ItemRow/ItemRow';
import { Text } from '@/shared/components/Text/Text';

export function EvidenceRow({ row, now }: { row: Entry; now: number }) {
  const { t } = useLingui();
  const { item } = row;
  const code = formatExitCode(item.exit_code);
  const labels = { passing: t`Passing`, failing: t`Failing`, unknown: t`Unknown result` };

  return (
    <ItemRow
      lead={<Icon name={selectResultIcon(row.result)} label={labels[row.result]} />}
      nodeRef={item.ref}
      title={item.claim || item.title}
    >
      {item.command ? (
        <Text as="code" tone="muted" size="sm" mono>
          {item.command}
        </Text>
      ) : null}
      <Meta tone={selectResultTone(row.result)}>
        <Trans>Exit code {code}</Trans>
      </Meta>
      <Meta>{item.commit}</Meta>
      <Meta>{row.ticket.title}</Meta>
      <Meta>{formatElapsed(item.at, now)}</Meta>
      <Meta tone="warning">{row.stale ? <Trans>Stale</Trans> : null}</Meta>
    </ItemRow>
  );
}
