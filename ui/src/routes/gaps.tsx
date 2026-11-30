import { createFileRoute } from '@tanstack/react-router';
import { SpecsHeader } from '@/domains/shell/components/SectionHeader';
import { parseGapsSearch } from '@/domains/gaps/utils/parsers';
import { GapsPage } from './-GapsPage';

export const Route = createFileRoute('/gaps')({
  staticData: { header: SpecsHeader },
  validateSearch: parseGapsSearch,
  component: GapsPage,
});
