import { Trans, useLingui } from '@lingui/react/macro';
import { VisuallyHidden } from 'react-aria-components';
import { EmptyState } from '@/shared/components/EmptyState/EmptyState';
import { ViewRow } from '@/domains/views/components/ViewRow';
import { useViews } from '@/domains/views/hooks/useViews';
import styles from '@/domains/views/components/Views.module.scss';

export function ViewsPage() {
  const { t } = useLingui();
  const { views, available } = useViews();

  return (
    <>
      <VisuallyHidden>
        <h1>
          <Trans>Views</Trans>
        </h1>
      </VisuallyHidden>
      {available ? null : (
        <p className={styles.warning} role="status">
          <Trans>Views cannot be saved because this browser blocks local storage.</Trans>
        </p>
      )}
      {views.length === 0 ? (
        <EmptyState
          title={t`No saved views`}
          hint={t`Apply filters on Work, Board or Inbox and choose Save view. Views stay on this device.`}
        />
      ) : (
        <ul className={styles.list} aria-label={t`Saved views`}>
          {views.map((view) => (
            <ViewRow key={view.id} view={view} />
          ))}
        </ul>
      )}
    </>
  );
}
