import { Trans, useLingui } from '@lingui/react/macro';
import { ViewLink } from '@/domains/views/components/ViewLink';
import { useViews } from '@/domains/views/hooks/useViews';
import styles from './Views.module.scss';

export function SavedViews({ linkClassName }: { linkClassName?: string }) {
  const { t } = useLingui();
  const { views } = useViews();
  return views.length === 0 ? null : (
    <section aria-label={t`Saved views`}>
      <p className={styles.meta}>
        <Trans>Views</Trans>
      </p>
      <ul className={styles.saved}>
        {views.map((view) => (
          <li key={view.id}>
            <ViewLink view={view} className={linkClassName}>
              {view.name}
            </ViewLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
