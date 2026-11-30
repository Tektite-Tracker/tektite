import { useMutation, useQueryClient } from '@tanstack/react-query';
import { claimMutation, newNodeMutation, setStatusMutation } from '@/shared/api/generated/@tanstack/react-query.gen';

export function useWorkActions() {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries();
  const setStatus = useMutation({ ...setStatusMutation(), onSuccess: refresh });
  const claim = useMutation({ ...claimMutation(), onSuccess: refresh });
  const create = useMutation({ ...newNodeMutation(), onSuccess: refresh });
  return {
    setStatus: (ref: string, status: string) => setStatus.mutate({ path: { ref }, body: { status } }),
    claim: (ref: string) => claim.mutate({ path: { ref }, body: {} }),
    createTicket: (title: string, parent: string | undefined, onDone: () => void) =>
      create.mutate({ body: { kind: 'ticket', title, ...(parent ? { parent } : {}) } }, { onSuccess: onDone }),
    statusError: setStatus.error,
    claimError: claim.error,
    createError: create.error,
    creating: create.isPending,
    reset: () => {
      setStatus.reset();
      claim.reset();
    },
  };
}
