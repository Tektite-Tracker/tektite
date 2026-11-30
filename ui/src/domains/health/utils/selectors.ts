export const severityOrder = ['error', 'warning', 'note'] as const;
export const policyCode = 'TKT-E105';
export const staleCode = 'TKT-W115';

export const selectIsPolicy = (problem: { code: string }): boolean => problem.code === policyCode;
export const selectIsStale = (problem: { code: string }): boolean => problem.code === staleCode;
export const selectTarget = (problem: { ref?: string; evidence?: string }): string =>
  problem.ref || problem.evidence || '';
