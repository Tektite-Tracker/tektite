import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { client } from '@/shared/api/generated/client.gen';
import { isAffectedByChange } from '@/domains/shell/utils/predicates';
import { parseChange } from '@/domains/shell/utils/parsers';
import type { UpdatesState } from './useUpdates';

export function useChangeStream(): UpdatesState {
  const queryClient = useQueryClient();
  const [state, setState] = useState<UpdatesState>('paused');

  useEffect(() => {
    const source = new EventSource(`${client.getConfig().baseUrl}/api/v1/changes`);
    source.addEventListener('open', () => setState('live'));
    source.addEventListener('error', () => setState('paused'));
    source.addEventListener('reset', () => {
      setState('live');
      void queryClient.invalidateQueries();
    });
    source.addEventListener('change', (event) => {
      const { refs } = parseChange((event as MessageEvent<string>).data);
      void queryClient.invalidateQueries({ predicate: (query) => isAffectedByChange(query.queryKey, refs) });
    });
    return () => source.close();
  }, [queryClient]);

  return state;
}
