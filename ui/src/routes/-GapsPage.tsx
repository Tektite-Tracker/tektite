import { Trans, useLingui } from '@lingui/react/macro';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useState } from 'react';
import { VisuallyHidden } from 'react-aria-components';
import { EmptyState } from '@/shared/components/EmptyState/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { List } from '@/shared/components/List/List';
import { MasterDetail } from '@/shared/components/MasterDetail/MasterDetail';
import { Row } from '@/shared/components/Row/Row';
import { SkeletonRows } from '@/shared/components/Skeleton/Skeleton';
import { Stack } from '@/shared/components/Stack/Stack';
import { CreateGapDialog } from '@/domains/gaps/components/CreateGapDialog';
import { GapDetail } from '@/domains/gaps/components/GapDetail';
import { GapRow } from '@/domains/gaps/components/GapRow';
import { GapsFilters } from '@/domains/gaps/components/GapsFilters';
import { useGaps } from '@/domains/gaps/hooks/useGaps';
import { groupByKind } from '@/domains/gaps/utils/groupers';
import { toGapsSearch, type GapsFilters as Filters } from '@/domains/gaps/utils/parsers';

export function GapsPage() {
  const { t } = useLingui();
  const navigate = useNavigate();
  const filters: Filters = useSearch({ from: '/gaps' });
  const gaps = useGaps(filters);
  const [selected, setSelected] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());

  const labels: Record<string, string> = { gap: t`Gaps`, item: t`Open items` };
  const groups = groupByKind(gaps.rows).map((group) => ({
    id: group.id,
    label: labels[group.id] ?? group.id,
    items: group.items,
  }));
  const selectedRow = gaps.rows.find((row) => row.key === selected);
  const change = (next: Filters) => void navigate({ to: '/gaps', search: toGapsSearch(next), replace: true });

  return (
    <Stack gap={4}>
      <VisuallyHidden>
        <h1>
          <Trans>Gaps</Trans>
        </h1>
      </VisuallyHidden>
      <Row>
        <CreateGapDialog parent={filters.under ?? ''} />
      </Row>
      <GapsFilters filters={filters} onChange={change} />
      {gaps.error ? <ErrorState error={gaps.error} onRetry={gaps.refetch} /> : null}
      {!gaps.error && gaps.isPending ? <SkeletonRows /> : null}
      {!gaps.error && !gaps.isPending && groups.length === 0 ? (
        <EmptyState title={t`No open gaps`} hint={t`Raise one with New gap.`} />
      ) : null}
      {!gaps.error && groups.length > 0 ? (
        <MasterDetail
          detailLabel={t`Gap details`}
          master={
            <List
              label={t`Gaps and open items`}
              groups={groups}
              renderRow={(row) => <GapRow row={row} />}
              textValue={(row) => row.text}
              selected={selected}
              onSelect={setSelected}
              collapsed={collapsed}
              onToggleGroup={(id) =>
                setCollapsed((current) =>
                  current.has(id) ? new Set([...current].filter((value) => value !== id)) : new Set([...current, id]),
                )
              }
            />
          }
          detail={selectedRow ? <GapDetail row={selectedRow} /> : null}
        />
      ) : null}
    </Stack>
  );
}
