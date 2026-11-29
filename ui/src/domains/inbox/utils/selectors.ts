export const countDistinctRefs = (lists: ReadonlyArray<ReadonlyArray<{ ref: string }> | null | undefined>) =>
  new Set(lists.flatMap((list) => (list ?? []).map((item) => item.ref))).size;
