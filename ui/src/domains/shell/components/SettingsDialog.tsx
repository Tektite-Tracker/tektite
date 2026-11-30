import { Trans, useLingui } from '@lingui/react/macro';
import { Dialog, DialogTitle } from '@/shared/components/Dialog/Dialog';
import { Radio, RadioGroup } from '@/shared/components/RadioGroup/RadioGroup';
import type { Settings } from '@/domains/shell/utils/parsers';
import { useSettings } from '@/domains/shell/hooks/useSettings';

type Props = { open: boolean; onOpenChange: (open: boolean) => void };

export function SettingsDialog({ open, onOpenChange }: Props) {
  const { t } = useLingui();
  const { settings, update } = useSettings();

  return (
    <Dialog isOpen={open} onOpenChange={onOpenChange} aria-label={t`Settings`}>
      <DialogTitle>
        <Trans>Settings</Trans>
      </DialogTitle>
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
    </Dialog>
  );
}
