import { createFileRoute } from '@tanstack/react-router';
import { parseActivitySearch } from '@/domains/activity/utils/parsers';
import { ActivityPage } from './-ActivityPage';

export const Route = createFileRoute('/activity')({
  validateSearch: parseActivitySearch,
  component: ActivityPage,
});
