import { useQuery } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import { Outlet, useMatches, useRouterState } from '@tanstack/react-router';
import { useInboxCount } from '@/domains/inbox/hooks/useInboxCount';
import { CreateNodeDialog } from '@/domains/nodes/components/CreateNodeDialog';
import { useCreateNodeCommands } from '@/domains/nodes/hooks/useCreateNodeCommands';
import { useNodeSearch } from '@/domains/nodes/hooks/useNodeSearch';
import { statusOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import { AppFrame } from '@/shared/components/AppFrame/AppFrame';
import { CommandPalette } from '@/domains/shell/components/CommandPalette';
import { useCommandHotkey } from '@/domains/shell/hooks/useCommandHotkey';
import { StatusBar } from '@/domains/shell/components/StatusBar';
import { SettingsDialog } from '@/domains/shell/components/SettingsDialog';
import { useSettingsCommands } from '@/domains/shell/hooks/useSettingsCommands';
import { Sidebar } from '@/domains/shell/components/Sidebar';
import { useCollapsed } from '@/domains/shell/hooks/useCollapsed';
import { useScreenCommands } from '@/domains/shell/hooks/useScreenCommands';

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
  const [createKind, setCreateKind] = useState<'plan' | 'ticket' | null>(null);
  useCreateNodeCommands(setCreateKind);
  useSettingsCommands(openSettings);
  useCommandHotkey(toggleCommandPalette);
  useScreenCommands();
  const nodeResults = useNodeSearch(paletteOpen);
  const headerMatch = matches.findLast((match) => match.staticData.header);
  const Header = headerMatch?.staticData.header;

  return (
    <AppFrame
      closeOn={pathname}
      sidebarCollapsed={collapsed}
      sidebar={
        <Sidebar
          title={status.data?.repository ?? ''}
          badges={{ '/inbox': inbox }}
          collapsed={collapsed}
          onToggleCollapsed={toggleCollapsed}
          onOpenSettings={openSettings}
        />
      }
      footer={<StatusBar />}
      header={Header && headerMatch ? <Header params={headerMatch.params as Record<string, string>} /> : null}
    >
      <Outlet />
      <CreateNodeDialog
        kind={createKind ?? 'ticket'}
        open={createKind !== null}
        onOpenChange={(open) => setCreateKind(open ? createKind : null)}
      />
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
      <CommandPalette
        open={paletteOpen}
        onOpenChange={changePaletteOpen}
        query={query}
        onQueryChange={setQuery}
        extra={nodeResults}
      />
    </AppFrame>
  );
}
