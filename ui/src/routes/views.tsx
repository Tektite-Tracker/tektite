import { createFileRoute } from '@tanstack/react-router';
import { SettingsHeader } from '@/domains/shell/components/SectionHeader';
import { ViewsPage } from './-ViewsPage';

export const Route = createFileRoute('/views')({
  staticData: { header: SettingsHeader },
  component: ViewsPage,
});
