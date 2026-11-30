import { Trans, useLingui } from '@lingui/react/macro';
import { Button } from '@/shared/components/Button/Button';
import { PromptDialog } from '@/domains/nodes/components/PromptDialog';
import { useViews } from '@/domains/views/hooks/useViews';
import { toViewSearch, type ViewScreen } from '@/domains/views/utils/parsers';
import { Text } from '@/shared/components/Text/Text';
import { Row } from '@/shared/components/Row/Row';

type Props = { screen: ViewScreen; search: Record<string, string | boolean | undefined> };

export function SaveViewButton({ screen, search }: Props) {
  const { t } = useLingui();
  const views = useViews();
  const filters = toViewSearch(search);
  const empty = Object.keys(filters).length === 0;

  return (
    <Row>
      <PromptDialog
        trigger={
          <Button isDisabled={empty || !views.available}>
            <Trans>Save view</Trans>
          </Button>
        }
        title={t`Save view`}
        fieldLabel={t`Name`}
        submitLabel={t`Save view`}
        pending={false}
        error={null}
        onSubmit={(name, close) => {
          views.save(name, screen, filters);
          close();
        }}
      />
      {views.available ? null : (
        <Text tone="muted">
          <Trans>Views cannot be saved because this browser blocks local storage.</Trans>
        </Text>
      )}
    </Row>
  );
}
