import type { Problem } from '@/shared/api/generated/types.gen';
import { selectIsPolicy, selectIsStale, severityOrder } from './selectors';

export type Counts = { error: number; warning: number; note: number };

export const mergeStale = (
  base: ReadonlyArray<Problem> | null | undefined,
  stale: ReadonlyArray<Problem> | null | undefined,
) => [...(base ?? []).filter((problem) => !selectIsStale(problem)), ...(stale ?? []).filter(selectIsStale)];

export const toCounts = (problems: ReadonlyArray<Problem>): Counts => ({
  error: problems.filter((problem) => problem.severity === 'error').length,
  warning: problems.filter((problem) => problem.severity === 'warning').length,
  note: problems.filter((problem) => problem.severity === 'note').length,
});

export const toSeverityGroups = (problems: ReadonlyArray<Problem>) =>
  severityOrder
    .map((severity) => ({
      id: severity,
      items: problems.filter((problem) => problem.severity === severity && !selectIsPolicy(problem)),
    }))
    .filter((group) => group.items.length > 0);

export const toPolicyViolations = (problems: ReadonlyArray<Problem>): Problem[] => problems.filter(selectIsPolicy);
