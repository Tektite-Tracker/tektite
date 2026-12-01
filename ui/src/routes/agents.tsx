import { createFileRoute } from '@tanstack/react-router';
import { SettingsHeader } from '@/domains/shell/components/SectionHeader';
import { AgentsPage } from './-AgentsPage';

export const Route = createFileRoute('/agents')({
  staticData: { header: SettingsHeader },
  component: AgentsPage,
});
