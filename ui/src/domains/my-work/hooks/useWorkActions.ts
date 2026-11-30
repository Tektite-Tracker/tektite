import { useMutation, useQueryClient } from '@tanstack/react-query';
import { claimMutation, releaseMutation } from '@/shared/api/generated/@tanstack/react-query.gen';

export function useWorkActions(ref: string) {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries();
  const claim = useMutation({ ...claimMutation(), onSuccess: refresh });
  const release = useMutation({ ...releaseMutation(), onSuccess: refresh });
  return {
    claim: () => claim.mutate({ path: { ref }, body: {} }),
    forceRelease: (reason: string, onDone: () => void) =>
      release.mutate({ path: { ref }, body: { force: true, reason } }, { onSuccess: onDone }),
    claimError: claim.error,
    releaseError: release.error,
    claiming: claim.isPending,
    releasing: release.isPending,
  };
}
