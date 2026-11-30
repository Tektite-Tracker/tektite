import { createFileRoute } from '@tanstack/react-router';
import { DashboardHeader } from '@/domains/shell/components/SectionHeader';
import { parseBoardSearch } from '@/domains/board/utils/parsers';
import { BoardPage } from './-BoardPage';

export const Route = createFileRoute('/board')({
  staticData: { header: DashboardHeader },
  validateSearch: parseBoardSearch,
  component: BoardPage,
});
