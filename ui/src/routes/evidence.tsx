import { createFileRoute } from '@tanstack/react-router';
import { SpecsHeader } from '@/domains/shell/components/SectionHeader';
import { parseEvidenceSearch } from '@/domains/evidence/utils/parsers';
import { EvidencePage } from './-EvidencePage';

export const Route = createFileRoute('/evidence')({
  staticData: { header: SpecsHeader },
  validateSearch: parseEvidenceSearch,
  component: EvidencePage,
});
