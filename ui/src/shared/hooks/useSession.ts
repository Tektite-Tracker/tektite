import { useQuery } from '@tanstack/react-query';
import { statusOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import { isHumanActor } from '@/shared/utils/predicates';

export function useSession() {
  const status = useQuery(statusOptions());
  const actor = status.data?.actor ?? '';
  return { actor, apiVersion: status.data?.api_version ?? '', isHuman: isHumanActor(actor) };
}
