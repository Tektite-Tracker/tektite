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
