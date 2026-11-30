export const selectIsExpired = (expiresAt: string, now: number): boolean => {
  const at = Date.parse(expiresAt);
  return Number.isNaN(at) || at <= now;
};

export const selectHasAutomated = (rows: ReadonlyArray<{ human: boolean }>): boolean => rows.some((row) => !row.human);
