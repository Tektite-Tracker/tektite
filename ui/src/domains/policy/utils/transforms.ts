import type { PolicyGate, Result } from '@/shared/api/generated/types.gen';

export type GateOutcome = { met: boolean; reason: string; items: readonly string[] };

export type GateRow = {
  key: string;
  gate: PolicyGate;
  kinds: readonly string[];
  labels: readonly string[];
  outcome: GateOutcome | null;
};

export const toGateRows = (
  gates: ReadonlyArray<PolicyGate> | null | undefined,
  results: ReadonlyArray<Result> | null | undefined,
): GateRow[] =>
  (gates ?? []).map((gate, index) => {
    const result = (results ?? []).find((item) => item.name === gate.name && item.rule === gate.rule);
    return {
      key: `${index}:${gate.name}:${gate.rule}`,
      gate,
      kinds: gate.kinds ?? [],
      labels: gate.labels ?? [],
      outcome: result ? { met: result.met, reason: result.reason, items: result.items ?? [] } : null,
    };
  });
