export type Change = { refs: string[]; changed: string[] };

const strings = (value: unknown) => (Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []);

export const parseChange = (data: string): Change => {
  try {
    const parsed: unknown = JSON.parse(data);
    const record = typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : {};
    return { refs: strings(record.refs), changed: strings(record.changed) };
  } catch {
    return { refs: [], changed: [] };
  }
};

export type Gate = { name: string; rule: string; reason: string; blocks: string; items: string[]; met: boolean };
export type ParsedError = { kind: string; message: string; hint: string; gates: Gate[] };

const text = (value: unknown) => (typeof value === 'string' ? value : '');

const parseGate = (value: unknown): Gate => {
  const record = typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};
  return { name: text(record.name), rule: text(record.rule), reason: text(record.reason), blocks: text(record.blocks), items: strings(record.items), met: record.met === true };
};

export const parseApiError = (error: unknown): ParsedError => {
  if (typeof error === 'object' && error !== null) {
    const record = error as Record<string, unknown>;
    if (typeof record.message === 'string' && record.message !== '') {
      return {
        kind: text(record.kind),
        message: record.message,
        hint: text(record.hint),
        gates: Array.isArray(record.gates) ? record.gates.map(parseGate) : [],
      };
    }
  }
  return { kind: '', message: typeof error === 'string' ? error : '', hint: '', gates: [] };
};
