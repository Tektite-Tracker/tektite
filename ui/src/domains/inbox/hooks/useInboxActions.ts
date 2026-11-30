import { useMutation, useQueryClient } from '@tanstack/react-query';
import { approveMutation, setStatusMutation } from '@/shared/api/generated/@tanstack/react-query.gen';

export function useInboxActions(ref: string) {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries();
  const approve = useMutation({ ...approveMutation(), onSuccess: refresh });
  const override = useMutation({ ...setStatusMutation(), onSuccess: refresh });
  return {
    approve: (revision: number) => approve.mutate({ path: { ref }, body: revision > 0 ? { revision } : {} }),
    override: (reason: string, onDone: () => void) =>
      override.mutate({ path: { ref }, body: { status: 'done', override: reason } }, { onSuccess: onDone }),
    approveError: approve.error,
    overrideError: override.error,
    approving: approve.isPending,
    overriding: override.isPending,
  };
}
