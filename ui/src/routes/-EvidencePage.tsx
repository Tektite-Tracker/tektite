import { Trans, useLingui } from '@lingui/react/macro';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useState } from 'react';
import { VisuallyHidden } from 'react-aria-components';
import { EmptyState } from '@/shared/components/EmptyState/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { List } from '@/shared/components/List/List';
import { MasterDetail } from '@/shared/components/MasterDetail/MasterDetail';
import { SkeletonRows } from '@/shared/components/Skeleton/Skeleton';
import { useNow } from '@/shared/hooks/useNow';
import { EvidenceDetail } from '@/domains/evidence/components/EvidenceDetail';
import { EvidenceFilters } from '@/domains/evidence/components/EvidenceFilters';
import { EvidenceRow } from '@/domains/evidence/components/EvidenceRow';
import { useEvidence } from '@/domains/evidence/hooks/useEvidence';
import { groupByResult } from '@/domains/evidence/utils/groupers';
import { hasEvidenceFilters, type EvidenceFilters as Filters } from '@/domains/evidence/utils/parsers';

const secondMs = 1000;

export function EvidencePage() {
  const { t } = useLingui();
  const navigate = useNavigate();
  const filters: Filters = useSearch({ from: '/evidence' });
  const evidence = useEvidence(filters);
  const now = useNow(secondMs);
  const [selected, setSelected] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());

  const labels: Record<string, string> = { failing: t`Failing`, passing: t`Passing`, unknown: t`Unknown result` };
  const groups = groupByResult(evidence.rows).map((group) => ({
    id: group.id,
    label: labels[group.id] ?? group.id,
    items: group.items,
  }));
  const selectedRow = evidence.rows.find((row) => row.key === selected);
  const change = (next: Filters) => void navigate({ to: '/evidence', search: next, replace: true });

  return (
    <>
      <VisuallyHidden>
        <h1>
          <Trans>Evidence</Trans>
        </h1>
      </VisuallyHidden>
      <EvidenceFilters filters={filters} onChange={change} />
      {evidence.error ? <ErrorState error={evidence.error} onRetry={evidence.refetch} /> : null}
      {!evidence.error && evidence.isPending ? <SkeletonRows /> : null}
      {!evidence.error && !evidence.isPending && groups.length === 0 ? (
        hasEvidenceFilters(filters) ? (
          <EmptyState
            title={t`No evidence matches these filters`}
            hint={t`Try removing a filter.`}
            action={{ label: t`Clear filters`, onPress: () => change({}) }}
          />
        ) : (
          <EmptyState title={t`There is no evidence yet`} hint={t`Attach some with tektite attach-evidence.`} />
        )
      ) : null}
      {!evidence.error && groups.length > 0 ? (
        <MasterDetail
          detailLabel={t`Evidence details`}
          master={
            <List
              label={t`Evidence`}
              groups={groups.map((group) => ({ ...group, items: group.items }))}
              renderRow={(row) => <EvidenceRow row={row} now={now} />}
              textValue={(row) => row.item.claim || row.item.title}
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
          detail={selectedRow ? <EvidenceDetail row={selectedRow} /> : null}
        />
      ) : null}
    </>
  );
}
