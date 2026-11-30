import { createFileRoute } from '@tanstack/react-router';
import { parseSpecsSearch } from '@/domains/specs/utils/parsers';
import { SpecsPage } from './-SpecsPage';

export const Route = createFileRoute('/specs/')({
  validateSearch: parseSpecsSearch,
  component: SpecsPage,
});
