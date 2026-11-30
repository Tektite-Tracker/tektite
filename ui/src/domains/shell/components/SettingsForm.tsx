import { Trans, useLingui } from '@lingui/react/macro';
import { Radio, RadioGroup } from '@/shared/components/RadioGroup/RadioGroup';
import { Stack } from '@/shared/components/Stack/Stack';
import { Text } from '@/shared/components/Text/Text';
import type { Settings } from '@/domains/shell/utils/parsers';
import { useSettings } from '@/domains/shell/hooks/useSettings';

export function SettingsForm() {
  const { t } = useLingui();
  const { settings, update } = useSettings();

  return (
    <Stack gap={4}>
      <Text as="p" tone="muted">
        <Trans>These preferences are saved on this device only.</Trans>
      </Text>
      <RadioGroup
        label={t`Theme`}
        value={settings.theme}
        onChange={(theme) => update({ theme: theme as Settings['theme'] })}
      >
        <Radio value="system">
          <Trans>System</Trans>
        </Radio>
        <Radio value="light">
          <Trans>Light</Trans>
        </Radio>
        <Radio value="dark">
          <Trans>Dark</Trans>
        </Radio>
      </RadioGroup>
      <RadioGroup
        label={t`Density`}
        value={settings.density}
        onChange={(density) => update({ density: density as Settings['density'] })}
      >
        <Radio value="comfortable">
          <Trans>Comfortable</Trans>
        </Radio>
        <Radio value="compact">
          <Trans>Compact</Trans>
        </Radio>
      </RadioGroup>
      <RadioGroup
        label={t`Language`}
        value={settings.locale}
        onChange={(locale) => update({ locale: locale as Settings['locale'] })}
      >
        <Radio value="en">English</Radio>
        <Radio value="es">Español</Radio>
      </RadioGroup>
    </Stack>
  );
}
