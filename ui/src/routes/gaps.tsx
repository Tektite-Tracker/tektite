import { createFileRoute } from '@tanstack/react-router';
import { parseGapsSearch } from '@/domains/gaps/utils/parsers';
import { GapsPage } from './-GapsPage';

export const Route = createFileRoute('/gaps')({
  validateSearch: parseGapsSearch,
  component: GapsPage,
});
