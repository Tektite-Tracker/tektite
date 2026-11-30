import { Trans, useLingui } from '@lingui/react/macro';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useState } from 'react';
import { VisuallyHidden } from 'react-aria-components';
import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import { EmptyState } from '@/shared/components/EmptyState/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { SkeletonRows } from '@/shared/components/Skeleton/Skeleton';
import { useNow } from '@/shared/hooks/useNow';
import { useOnVisible } from '@/shared/hooks/useOnVisible';
import { ActivityEntry } from '@/domains/activity/components/ActivityEntry';
import { ActivityFilters } from '@/domains/activity/components/ActivityFilters';
import { useActivity } from '@/domains/activity/hooks/useActivity';
import { hasActivityFilters, type ActivityFilters as Filters } from '@/domains/activity/utils/parsers';
import styles from './-ActivityPage.module.scss';

const minuteMs = 30_000;

export function ActivityPage() {
  const { t } = useLingui();
  const navigate = useNavigate();
  const filters: Filters = useSearch({ from: '/activity' });
  const activity = useActivity(filters);
  const now = useNow(minuteMs);
  const sentinel = useOnVisible(activity.loadMore);
  const [open, setOpen] = useState(hasActivityFilters(filters));
  const change = (next: Filters) => void navigate({ to: '/activity', search: next, replace: true });

  return (
    <>
      <VisuallyHidden>
        <h1>
          <Trans>Activity</Trans>
        </h1>
      </VisuallyHidden>
      <div className={styles.toolbar}>
        <Button aria-expanded={open} onPress={() => setOpen((current) => !current)}>
          <Icon name="filter" />
          <Trans>Filters</Trans>
        </Button>
      </div>
      {open ? <ActivityFilters filters={filters} onChange={change} /> : null}
      {activity.error ? <ErrorState error={activity.error} onRetry={() => void activity.refetch()} /> : null}
      {!activity.error && activity.isPending ? <SkeletonRows /> : null}
      {!activity.error && !activity.isPending && activity.entries.length === 0 ? (
        hasActivityFilters(filters) ? (
          <EmptyState
            title={t`No events match these filters`}
            hint={t`Try removing a filter.`}
            action={{ label: t`Clear filters`, onPress: () => change({}) }}
          />
        ) : (
          <EmptyState title={t`Nothing has happened yet`} hint={t`Events appear here as people and agents act.`} />
        )
      ) : null}
      {activity.entries.length > 0 ? (
        <>
          <ol className={styles.feed} aria-label={t`Events, newest first`}>
            {activity.entries.map((event) => (
              <ActivityEntry key={event.id} event={event} now={now} />
            ))}
          </ol>
          {activity.hasNextPage ? (
            <div className={styles.more} ref={sentinel}>
              <Button isDisabled={activity.isFetchingNextPage} onPress={activity.loadMore}>
                <Trans>Load older events</Trans>
              </Button>
            </div>
          ) : null}
        </>
      ) : null}
    </>
  );
}
