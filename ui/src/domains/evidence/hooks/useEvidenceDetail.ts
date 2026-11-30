import { useQuery } from '@tanstack/react-query';
import { evidenceOutputOptions, showNodeOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import { selectFiles } from '@/domains/evidence/utils/selectors';

export function useEvidenceDetail(ref: string) {
  const node = useQuery(showNodeOptions({ path: { ref } }));
  const output = useQuery(evidenceOutputOptions({ path: { ref } }));
  return { node, output, files: selectFiles(node.data?.fields) };
}
