import { useQuery } from '@tanstack/react-query';
import { Outlet, useMatches, useRouterState } from '@tanstack/react-router';
import { useInboxCount } from '@/domains/inbox/hooks/useInboxCount';
import { statusOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import { AppFrame } from '@/shared/components/AppFrame/AppFrame';
import { Sidebar } from '@/shared/navigation/Sidebar';
import { useCollapsed } from '@/shared/navigation/useCollapsed';

export function Shell() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const matches = useMatches();
  const status = useQuery(statusOptions());
  const inbox = useInboxCount();
  const [collapsed, toggleCollapsed] = useCollapsed();
  const headerMatch = matches.findLast((match) => match.staticData.header);
  const Header = headerMatch?.staticData.header;

  return (
    <AppFrame
      closeOn={pathname}
      sidebarCollapsed={collapsed}
      sidebar={<Sidebar title={status.data?.repository ?? ''} badges={{ '/inbox': inbox }} collapsed={collapsed} onToggleCollapsed={toggleCollapsed} />}
      header={Header && headerMatch ? <Header params={headerMatch.params as Record<string, string>} /> : null}
    >
      <Outlet />
    </AppFrame>
  );
}
