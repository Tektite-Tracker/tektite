import { createFileRoute } from '@tanstack/react-router';
import { ActivityHeader } from '@/domains/shell/components/SectionHeader';
import { parseActivitySearch } from '@/domains/activity/utils/parsers';
import { ActivityPage } from './-ActivityPage';

export const Route = createFileRoute('/activity')({
  staticData: { header: ActivityHeader },
  validateSearch: parseActivitySearch,
  component: ActivityPage,
});
