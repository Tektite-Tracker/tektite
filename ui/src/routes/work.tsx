import { createFileRoute } from '@tanstack/react-router';
import { parseWorkSearch } from '@/domains/work/utils/parsers';
import { WorkPage } from './-WorkPage';

export const Route = createFileRoute('/work')({
  validateSearch: parseWorkSearch,
  component: WorkPage,
});
