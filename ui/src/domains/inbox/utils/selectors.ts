export const countDistinctRefs = (lists: ReadonlyArray<ReadonlyArray<{ ref: string }> | null | undefined>) =>
  new Set(lists.flatMap((list) => (list ?? []).map((item) => item.ref))).size;

export const selectUnmetGateNames = (gates: ReadonlyArray<{ met: boolean; name: string }> | null | undefined) =>
  (gates ?? []).filter((gate) => !gate.met).map((gate) => gate.name);
