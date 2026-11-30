import { Trans, useLingui } from '@lingui/react/macro';
import { useMutation } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useState } from 'react';
import { VisuallyHidden } from 'react-aria-components';
import { setStatusMutation } from '@/shared/api/generated/@tanstack/react-query.gen';
import type { ListItem } from '@/shared/api/generated/types.gen';
import { EmptyState } from '@/shared/components/EmptyState/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { SkeletonRows } from '@/shared/components/Skeleton/Skeleton';
import { ActionError } from '@/domains/nodes/components/ActionError';
import { SaveViewButton } from '@/domains/views/components/SaveViewButton';
import { BoardColumn } from '@/domains/board/components/BoardColumn';
import { BoardFilters } from '@/domains/board/components/BoardFilters';
import { useBoard } from '@/domains/board/hooks/useBoard';
import { toBoardSearch, type BoardFilters as Filters } from '@/domains/board/utils/parsers';
import { toColumns } from '@/domains/board/utils/transforms';
import styles from './-BoardPage.module.scss';

export function BoardPage() {
  const { t } = useLingui();
  const navigate = useNavigate();
  const filters: Filters = useSearch({ from: '/board' });
  const board = useBoard(filters);
  const setStatus = useMutation({ ...setStatusMutation(), onError: () => void board.refetch() });
  const [frozen, setFrozen] = useState<readonly ListItem[] | null>(null);

  const labels: Record<string, string> = {
    open: t`Open`,
    active: t`Active`,
    blocked: t`Blocked`,
    review: t`Review`,
    done: t`Done`,
    dropped: t`Dropped`,
    other: t`Other`,
  };
  const columns = toColumns(frozen ?? board.cards, filters.dropped === true);
  const move = (ref: string, status: string) =>
    setStatus.isPending ? undefined : setStatus.mutate({ path: { ref }, body: { status } });
  const change = (next: Filters) => void navigate({ to: '/board', search: toBoardSearch(next), replace: true });

  return (
    <>
      <VisuallyHidden>
        <h1>
          <Trans>Board</Trans>
        </h1>
      </VisuallyHidden>
      <BoardFilters filters={filters} onChange={change} />
      <SaveViewButton screen="board" search={toBoardSearch(filters)} />
      {setStatus.error ? <ActionError error={setStatus.error} /> : null}
      {board.error ? <ErrorState error={board.error} onRetry={() => void board.refetch()} /> : null}
      {!board.error && board.isPending ? <SkeletonRows /> : null}
      {!board.error && !board.isPending && board.cards.length === 0 ? (
        <EmptyState title={t`There are no tickets yet`} hint={t`Create a ticket with tektite new ticket.`} />
      ) : null}
      {!board.error && board.cards.length > 0 ? (
        <div className={styles.board}>
          {columns.map((column) => (
            <BoardColumn
              key={column.id}
              id={column.id}
              label={labels[column.id] ?? column.id}
              items={column.items}
              showDropped={filters.dropped === true}
              onMove={move}
              onDragStart={() => setFrozen(board.cards)}
              onDragEnd={() => setFrozen(null)}
            />
          ))}
        </div>
      ) : null}
    </>
  );
}
