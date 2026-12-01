import { createFileRoute } from '@tanstack/react-router';
import { SpecsHeader } from '@/domains/shell/components/SectionHeader';
import { parseSpecsSearch } from '@/domains/specs/utils/parsers';
import { SpecsPage } from './-SpecsPage';

export const Route = createFileRoute('/specs/')({
  staticData: { header: SpecsHeader },
  validateSearch: parseSpecsSearch,
  component: SpecsPage,
});
