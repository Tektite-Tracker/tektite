import { Trans, useLingui } from '@lingui/react/macro';
import { Button } from '@/shared/components/Button/Button';
import { copyText } from '@/shared/utils/dom';
import { PromptDialog } from '@/domains/nodes/components/PromptDialog';
import { ViewLink } from '@/domains/views/components/ViewLink';
import { deleteView, renameView } from '@/domains/views/hooks/useViews';
import { selectAddress, selectFilterSummary } from '@/domains/views/utils/selectors';
import type { View } from '@/domains/views/utils/parsers';
import styles from './Views.module.scss';

export function ViewRow({ view }: { view: View }) {
  const { t } = useLingui();
  const name = view.name;
  const summary = selectFilterSummary(view.search);

  return (
    <li className={styles.view} aria-label={name}>
      <ViewLink view={view} className={styles.name}>
        {name}
      </ViewLink>
      <span className={styles.meta}>
        {view.screen}
        {summary ? ` · ${summary}` : ''}
      </span>
      <div className={styles.actions}>
        <Button
          onPress={() => copyText(selectAddress(view, window.location.origin))}
          aria-label={t`Copy address of ${name}`}
        >
          <Trans>Copy address</Trans>
        </Button>
        <PromptDialog
          trigger={
            <Button aria-label={t`Rename ${name}`}>
              <Trans>Rename</Trans>
            </Button>
          }
          title={t`Rename view`}
          fieldLabel={t`Name`}
          submitLabel={t`Rename`}
          pending={false}
          error={null}
          onSubmit={(next, close) => {
            renameView(view.id, next);
            close();
          }}
        />
        <Button onPress={() => deleteView(view.id)} aria-label={t`Delete ${name}`}>
          <Trans>Delete</Trans>
        </Button>
      </div>
    </li>
  );
}
