import { createFileRoute } from '@tanstack/react-router';
import { DashboardHeader } from '@/domains/shell/components/SectionHeader';
import { parseWorkSearch } from '@/domains/work/utils/parsers';
import { WorkPage } from './-WorkPage';

export const Route = createFileRoute('/work')({
  staticData: { header: DashboardHeader },
  validateSearch: parseWorkSearch,
  component: WorkPage,
});
