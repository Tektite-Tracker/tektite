import { Trans, useLingui } from '@lingui/react/macro';
import { ViewLink } from '@/domains/views/components/ViewLink';
import { useViews } from '@/domains/views/hooks/useViews';
import { Text } from '@/shared/components/Text/Text';
import { Stack } from '@/shared/components/Stack/Stack';

export function SavedViews({ linkClassName, activeClassName }: { linkClassName?: string; activeClassName?: string }) {
  const { t } = useLingui();
  const { views } = useViews();
  return views.length === 0 ? null : (
    <section aria-label={t`Saved views`}>
      <Text as="p" tone="muted" size="sm">
        <Trans>Views</Trans>
      </Text>
      <Stack as="ul" gap={1}>
        {views.map((view) => (
          <li key={view.id}>
            <ViewLink view={view} className={linkClassName} activeClassName={activeClassName}>
              {view.name}
            </ViewLink>
          </li>
        ))}
      </Stack>
    </section>
  );
}
