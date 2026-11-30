import { Trans, useLingui } from '@lingui/react/macro';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useState } from 'react';
import { VisuallyHidden } from 'react-aria-components';
import { EmptyState } from '@/shared/components/EmptyState/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { List } from '@/shared/components/List/List';
import { MasterDetail } from '@/shared/components/MasterDetail/MasterDetail';
import { SkeletonRows } from '@/shared/components/Skeleton/Skeleton';
import { SaveViewButton } from '@/domains/views/components/SaveViewButton';
import { InboxDetail } from '@/domains/inbox/components/InboxDetail';
import { InboxFilters } from '@/domains/inbox/components/InboxFilters';
import { InboxRow } from '@/domains/inbox/components/InboxRow';
import { useInbox } from '@/domains/inbox/hooks/useInbox';
import { useNow } from '@/shared/hooks/useNow';
import { toInboxSearch, type InboxFilters as Filters } from '@/domains/inbox/utils/parsers';
import { refOfKey, type Need } from '@/domains/inbox/utils/transforms';

export function InboxPage() {
  const { t } = useLingui();
  const navigate = useNavigate();
  const filters: Filters = useSearch({ from: '/inbox' });
  const inbox = useInbox(filters);
  const now = useNow();
  const [selected, setSelected] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());

  const labels: Record<Need, string> = { approval: t`Approval`, override: t`Override`, review: t`Review` };
  const groups = inbox.groups.map((group) => ({ ...group, label: labels[group.id] }));

  const selectedRow = groups.flatMap((group) => group.items).find((row) => row.key === selected);
  const filterBar = (
    <InboxFilters
      filters={filters}
      onChange={(next) => void navigate({ to: '/inbox', search: toInboxSearch(next), replace: true })}
    />
  );

  const content = (
    <>
      <VisuallyHidden>
        <h1>
          <Trans>Inbox</Trans>
        </h1>
      </VisuallyHidden>
      {filterBar}
      <SaveViewButton screen="inbox" search={toInboxSearch(filters)} />
      {groups.length === 0 ? (
        <EmptyState
          title={t`Nothing needs your attention`}
          hint={t`Nothing is waiting on a human right now.`}
          action={{ label: t`Go to My work`, onPress: () => void navigate({ to: '/my-work' }) }}
        />
      ) : (
        <MasterDetail
          detailLabel={t`Preview`}
          master={
            <List
              label={t`Waiting on a human`}
              groups={groups.map((group) => ({ id: group.id, label: group.label, items: group.items }))}
              renderRow={(row) => <InboxRow item={row.item} need={row.need} now={now} />}
              textValue={(row) => row.item.title}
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
          detail={
            selectedRow ? <InboxDetail nodeRef={refOfKey(selectedRow.key) ?? ''} need={selectedRow.need} /> : null
          }
        />
      )}
    </>
  );

  return inbox.error ? (
    <ErrorState error={inbox.error} onRetry={inbox.refetch} />
  ) : inbox.isPending ? (
    <SkeletonRows />
  ) : (
    content
  );
}
