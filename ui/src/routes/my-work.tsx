import { createFileRoute } from '@tanstack/react-router';
import { DashboardHeader } from '@/domains/shell/components/SectionHeader';
import { MyWorkPage } from './-MyWorkPage';

export const Route = createFileRoute('/my-work')({
  staticData: { header: DashboardHeader },
  component: MyWorkPage,
});
