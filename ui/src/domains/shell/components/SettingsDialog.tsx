import { useLingui } from '@lingui/react/macro';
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
      <DialogTitle>{t`Settings`}</DialogTitle>
      <RadioGroup label={t`Theme`} value={settings.theme} onChange={(theme) => update({ theme: theme as Settings['theme'] })}>
        <Radio value="system">{t`System`}</Radio>
        <Radio value="light">{t`Light`}</Radio>
        <Radio value="dark">{t`Dark`}</Radio>
      </RadioGroup>
      <RadioGroup label={t`Density`} value={settings.density} onChange={(density) => update({ density: density as Settings['density'] })}>
        <Radio value="comfortable">{t`Comfortable`}</Radio>
        <Radio value="compact">{t`Compact`}</Radio>
      </RadioGroup>
      <RadioGroup label={t`Language`} value={settings.locale} onChange={(locale) => update({ locale: locale as Settings['locale'] })}>
        <Radio value="en">English</Radio>
        <Radio value="es">Español</Radio>
      </RadioGroup>
    </Dialog>
  );
}
