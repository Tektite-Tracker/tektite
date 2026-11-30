import { createFileRoute } from '@tanstack/react-router';
import { DashboardHeader } from '@/domains/shell/components/SectionHeader';
import { parseInboxSearch } from '@/domains/inbox/utils/parsers';
import { InboxPage } from './-InboxPage';

export const Route = createFileRoute('/inbox')({
  staticData: { header: DashboardHeader },
  validateSearch: parseInboxSearch,
  component: InboxPage,
});
