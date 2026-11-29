import { useQuery } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import { Outlet, useMatches, useRouterState } from '@tanstack/react-router';
import { useInboxCount } from '@/domains/inbox/hooks/useInboxCount';
import { useNodeSearch } from '@/domains/nodes/hooks/useNodeSearch';
import { statusOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import { AppFrame } from '@/shared/components/AppFrame/AppFrame';
import { CommandPalette } from '@/shared/commands/CommandPalette';
import { useCommandHotkey } from '@/shared/commands/useCommandHotkey';
import { StatusBar } from '@/shared/connection/StatusBar';
import { SettingsDialog } from '@/shared/settings/SettingsDialog';
import { useSettingsCommands } from '@/shared/settings/useSettingsCommands';
import { Sidebar } from '@/shared/navigation/Sidebar';
import { useCollapsed } from '@/shared/navigation/useCollapsed';
import { useScreenCommands } from '@/shared/navigation/useScreenCommands';

export function Shell() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const matches = useMatches();
  const status = useQuery(statusOptions());
  const inbox = useInboxCount();
  const [collapsed, toggleCollapsed] = useCollapsed();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState('');
  const toggleCommandPalette = useCallback(() => setPaletteOpen((open) => !open), []);
  const changePaletteOpen = useCallback((open: boolean) => {
    setPaletteOpen(open);
    if (!open) setQuery('');
  }, []);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const openSettings = useCallback(() => setSettingsOpen(true), []);
  useSettingsCommands(openSettings);
  useCommandHotkey(toggleCommandPalette);
  useScreenCommands();
  const nodeResults = useNodeSearch(query, paletteOpen);
  const headerMatch = matches.findLast((match) => match.staticData.header);
  const Header = headerMatch?.staticData.header;

  return (
    <AppFrame
      closeOn={pathname}
      sidebarCollapsed={collapsed}
      sidebar={<Sidebar title={status.data?.repository ?? ''} badges={{ '/inbox': inbox }} collapsed={collapsed} onToggleCollapsed={toggleCollapsed} onOpenSettings={openSettings} />}
      footer={<StatusBar />}
      header={Header && headerMatch ? <Header params={headerMatch.params as Record<string, string>} /> : null}
    >
      <Outlet />
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
      <CommandPalette open={paletteOpen} onOpenChange={changePaletteOpen} query={query} onQueryChange={setQuery} extra={nodeResults} />
    </AppFrame>
  );
}
