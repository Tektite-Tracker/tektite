import { createFileRoute } from '@tanstack/react-router';
import { parseHealthSearch } from '@/domains/health/utils/parsers';
import { HealthPage } from './-HealthPage';

export const Route = createFileRoute('/health')({
  validateSearch: parseHealthSearch,
  component: HealthPage,
});
