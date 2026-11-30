import { Trans, useLingui } from '@lingui/react/macro';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { VisuallyHidden } from 'react-aria-components';
import { EmptyState } from '@/shared/components/EmptyState/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { List } from '@/shared/components/List/List';
import { MasterDetail } from '@/shared/components/MasterDetail/MasterDetail';
import { SkeletonRows } from '@/shared/components/Skeleton/Skeleton';
import { useNow } from '@/shared/hooks/useNow';
import { MyWorkDetail } from '@/domains/my-work/components/MyWorkDetail';
import { MyWorkRow } from '@/domains/my-work/components/MyWorkRow';
import { useMyWork } from '@/domains/my-work/hooks/useMyWork';
import { hasActiveWork, type WorkGroupId } from '@/domains/my-work/utils/transforms';

const secondMs = 1000;

export function MyWorkPage() {
  const { t } = useLingui();
  const navigate = useNavigate();
  const work = useMyWork();
  const now = useNow(secondMs);
  const [selected, setSelected] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());

  const labels: Record<WorkGroupId, string> = { mine: t`Mine`, agents: t`Agents`, recent: t`Recent`, next: t`Next up` };
  const groups = work.groups.map((group) => ({ id: group.id, label: labels[group.id], items: group.items }));
  const selectedRow = groups.flatMap((group) => group.items).find((row) => row.key === selected);

  const content = (
    <>
      <VisuallyHidden>
        <h1>
          <Trans>My work</Trans>
        </h1>
      </VisuallyHidden>
      {!hasActiveWork(work.groups) ? (
        <EmptyState
          title={t`No work is in progress`}
          hint={t`Nothing is leased and nothing was touched recently.`}
          action={{ label: t`Go to Work`, onPress: () => void navigate({ to: '/work' }) }}
        />
      ) : null}
      {groups.length > 0 ? (
        <MasterDetail
          detailLabel={t`Details`}
          master={
            <List
              label={t`Work in progress`}
              groups={groups}
              renderRow={(row) => <MyWorkRow row={row} now={now} />}
              textValue={(row) => row.title}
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
          detail={selectedRow ? <MyWorkDetail row={selectedRow} now={now} /> : null}
        />
      ) : null}
    </>
  );

  return work.error ? (
    <ErrorState error={work.error} onRetry={work.refetch} />
  ) : work.isPending ? (
    <SkeletonRows />
  ) : (
    content
  );
}
