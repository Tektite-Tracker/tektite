import { useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useMemo } from 'react';
import { listNodesOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import type { Command } from '@/shared/commands/types';
import { filterByQuery } from '@/shared/utils/filters';
import { selectKindIcon } from '@/shared/utils/selectors';

const limit = 20;

export function useNodeSearch(query: string, enabled: boolean): Command[] {
  const navigate = useNavigate();
  const nodes = useQuery({ ...listNodesOptions(), enabled });
  const candidates = useMemo<Command[]>(
    () =>
      (nodes.data ?? []).map((node) => ({
        id: `node:${node.ref}`,
        label: node.title,
        icon: selectKindIcon(node.kind),
        hint: `${node.kind} · ${node.status}`,
        keywords: [node.ref, node.id],
        run: () => void navigate({ to: '/nodes/$ref', params: { ref: node.ref } }),
      })),
    [nodes.data, navigate],
  );
  return useMemo(() => (query.trim() ? filterByQuery(candidates, query, limit) : []), [candidates, query]);
}
