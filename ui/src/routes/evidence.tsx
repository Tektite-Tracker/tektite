import { createFileRoute } from '@tanstack/react-router';
import { parseEvidenceSearch } from '@/domains/evidence/utils/parsers';
import { EvidencePage } from './-EvidencePage';

export const Route = createFileRoute('/evidence')({
  validateSearch: parseEvidenceSearch,
  component: EvidencePage,
});
