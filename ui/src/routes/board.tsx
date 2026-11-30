import { createFileRoute } from '@tanstack/react-router';
import { parseBoardSearch } from '@/domains/board/utils/parsers';
import { BoardPage } from './-BoardPage';

export const Route = createFileRoute('/board')({
  validateSearch: parseBoardSearch,
  component: BoardPage,
});
