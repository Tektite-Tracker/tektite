import { createFileRoute } from '@tanstack/react-router';
import { parseInboxSearch } from '@/domains/inbox/utils/parsers';
import { InboxPage } from './-InboxPage';

export const Route = createFileRoute('/inbox')({
  validateSearch: parseInboxSearch,
  component: InboxPage,
});
