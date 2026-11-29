export const supportedApiVersion = 'v1';

export const isCompatibleApiVersion = (apiVersion: string) => apiVersion === supportedApiVersion;

type KeyHead = { _id?: string; path?: { ref?: string } };

const statusId = 'status';

export const isAffectedByChange = (queryKey: readonly unknown[], refs: readonly string[]) => {
  const head = (queryKey[0] ?? {}) as KeyHead;
  const ref = head.path?.ref;
  if (head._id === statusId) return false;
  return ref === undefined || refs.some((touched) => touched.includes(ref));
};
