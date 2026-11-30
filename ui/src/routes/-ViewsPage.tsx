import { Trans, useLingui } from '@lingui/react/macro';
import { VisuallyHidden } from 'react-aria-components';
import { EmptyState } from '@/shared/components/EmptyState/EmptyState';
import { ViewRow } from '@/domains/views/components/ViewRow';
import { useViews } from '@/domains/views/hooks/useViews';
import { Stack } from '@/shared/components/Stack/Stack';
import { Text } from '@/shared/components/Text/Text';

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
        <Text as="p" tone="warning" role="status">
          <Trans>Views cannot be saved because this browser blocks local storage.</Trans>
        </Text>
      )}
      {views.length === 0 ? (
        <EmptyState
          title={t`No saved views`}
          hint={t`Apply filters on Work, Board or Inbox and choose Save view. Views stay on this device.`}
        />
      ) : (
        <Stack as="ul" gap={1} aria-label={t`Saved views`}>
          {views.map((view) => (
            <ViewRow key={view.id} view={view} />
          ))}
        </Stack>
      )}
    </>
  );
}
