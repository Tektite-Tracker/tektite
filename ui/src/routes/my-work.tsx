import { createFileRoute } from '@tanstack/react-router';
import { MyWorkPage } from './-MyWorkPage';

export const Route = createFileRoute('/my-work')({
  component: MyWorkPage,
});
