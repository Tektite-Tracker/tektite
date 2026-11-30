import { createFileRoute } from '@tanstack/react-router';
import { parsePolicySearch } from '@/domains/policy/utils/parsers';
import { PolicyPage } from './-PolicyPage';

export const Route = createFileRoute('/policy')({
  validateSearch: parsePolicySearch,
  component: PolicyPage,
});
