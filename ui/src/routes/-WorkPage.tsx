import { Trans, useLingui } from '@lingui/react/macro';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { VisuallyHidden } from 'react-aria-components';
import { claimMutation } from '@/shared/api/generated/@tanstack/react-query.gen';
import { EmptyState } from '@/shared/components/EmptyState/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { List } from '@/shared/components/List/List';
import { MasterDetail } from '@/shared/components/MasterDetail/MasterDetail';
import { SkeletonRows } from '@/shared/components/Skeleton/Skeleton';
import { useNow } from '@/shared/hooks/useNow';
import { SaveViewButton } from '@/domains/views/components/SaveViewButton';
import { CreateNodeDialog } from '@/domains/nodes/components/CreateNodeDialog';
import { WorkDetail } from '@/domains/work/components/WorkDetail';
import { WorkFilters } from '@/domains/work/components/WorkFilters';
import { WorkRow } from '@/domains/work/components/WorkRow';
import { useWork } from '@/domains/work/hooks/useWork';
import { hasFilters, toWorkSearch, type WorkFilters as Filters } from '@/domains/work/utils/parsers';
import { closedStatuses } from '@/domains/work/utils/selectors';
import { toStatusGroups } from '@/domains/work/utils/transforms';

const secondMs = 1000;

export function WorkPage() {
  const { t } = useLingui();
  const navigate = useNavigate();
  const filters: Filters = useSearch({ from: '/work' });
  const work = useWork(filters);
  const now = useNow(secondMs);
  const claim = useMutation(claimMutation());
  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set(closedStatuses));

  const labels: Record<string, string> = {
    active: t`Active`,
    review: t`Review`,
    blocked: t`Blocked`,
    open: t`Open`,
    done: t`Done`,
    dropped: t`Dropped`,
    other: t`Other`,
  };
  const rows = toStatusGroups(work.rows.map((item) => ({ ...item, key: item.ref })));
  const groups = rows.map((group) => ({ id: group.id, label: labels[group.id] ?? group.id, items: group.items }));
  const selectedItem = work.rows.find((item) => item.ref === selected);
  const shortcuts = useMemo(
    () => ({
      c: () => setCreateOpen(true),
      l: (key: string | null) => {
        const item = work.rows.find((candidate) => candidate.ref === key);
        if (item && !item.claim?.holder) claim.mutate({ path: { ref: item.ref }, body: {} });
      },
    }),
    [work.rows, claim],
  );
  const change = (next: Filters) => void navigate({ to: '/work', search: toWorkSearch(next), replace: true });

  return (
    <>
      <VisuallyHidden>
        <h1>
          <Trans>Work</Trans>
        </h1>
      </VisuallyHidden>
      <CreateNodeDialog kind="ticket" open={createOpen} onOpenChange={setCreateOpen} parent={filters.under} />
      <WorkFilters filters={filters} onChange={change} />
      <SaveViewButton screen="work" search={toWorkSearch(filters)} />
      {work.error ? <ErrorState error={work.error} onRetry={() => void work.refetch()} /> : null}
      {!work.error && work.isPending ? <SkeletonRows /> : null}
      {!work.error && !work.isPending && groups.length === 0 ? (
        hasFilters(filters) ? (
          <EmptyState
            title={t`No nodes match these filters`}
            hint={t`Try removing a filter.`}
            action={{ label: t`Clear filters`, onPress: () => change({}) }}
          />
        ) : (
          <EmptyState title={t`There is no work yet`} hint={t`Create a ticket with tektite new ticket.`} />
        )
      ) : null}
      {!work.error && groups.length > 0 ? (
        <MasterDetail
          detailLabel={t`Details`}
          master={
            <List
              label={t`Work`}
              groups={groups}
              renderRow={(item) => <WorkRow item={item} lookup={work.lookup} now={now} />}
              textValue={(item) => item.title}
              selected={selected}
              shortcuts={shortcuts}
              onSelect={setSelected}
              collapsed={collapsed}
              onToggleGroup={(id) =>
                setCollapsed((current) =>
                  current.has(id) ? new Set([...current].filter((value) => value !== id)) : new Set([...current, id]),
                )
              }
            />
          }
          detail={selectedItem ? <WorkDetail nodeRef={selectedItem.ref} /> : null}
        />
      ) : null}
    </>
  );
}
