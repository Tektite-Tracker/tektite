import { createFileRoute } from '@tanstack/react-router';
import { SettingsHeader } from '@/domains/shell/components/SectionHeader';
import { SettingsForm } from '@/domains/shell/components/SettingsForm';

export const Route = createFileRoute('/settings')({
  staticData: { header: SettingsHeader },
  component: SettingsForm,
});
