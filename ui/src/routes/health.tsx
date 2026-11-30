import { createFileRoute } from '@tanstack/react-router';
import { SettingsHeader } from '@/domains/shell/components/SectionHeader';
import { parseHealthSearch } from '@/domains/health/utils/parsers';
import { HealthPage } from './-HealthPage';

export const Route = createFileRoute('/health')({
  staticData: { header: SettingsHeader },
  validateSearch: parseHealthSearch,
  component: HealthPage,
});
