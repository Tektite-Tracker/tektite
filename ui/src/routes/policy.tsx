import { createFileRoute } from '@tanstack/react-router';
import { SettingsHeader } from '@/domains/shell/components/SectionHeader';
import { parsePolicySearch } from '@/domains/policy/utils/parsers';
import { PolicyPage } from './-PolicyPage';

export const Route = createFileRoute('/policy')({
  staticData: { header: SettingsHeader },
  validateSearch: parsePolicySearch,
  component: PolicyPage,
});
