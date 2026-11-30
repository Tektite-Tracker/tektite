import { useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useMemo } from 'react';
import { listNodesOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import type { Command } from '@/shared/hooks/useCommands';
import { selectKindIcon } from '@/domains/nodes/utils/selectors';

export function useNodeSearch(enabled: boolean): Command[] {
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
  return candidates;
}
