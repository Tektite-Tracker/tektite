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

export const parseGates = (value: unknown): Gate[] => (Array.isArray(value) ? value.map(parseGate) : []);

export const parseApiError = (error: unknown): ParsedError => {
  if (typeof error === 'object' && error !== null) {
    const record = error as Record<string, unknown>;
    if (typeof record.message === 'string' && record.message !== '') {
      return {
        kind: text(record.kind),
        message: record.message,
        hint: text(record.hint),
        gates: parseGates(record.gates),
      };
    }
  }
  return { kind: '', message: typeof error === 'string' ? error : '', hint: '', gates: [] };
};

export type WikilinkPart = { text: string } | { target: string; label: string };

const wikilinkPattern = /\[\[([^\][|#\n]+)(?:#[^\][|\n]*)?(?:\|([^\][\n]*))?\]\]/g;

export const splitWikilinks = (text: string): WikilinkPart[] => {
  const parts: WikilinkPart[] = [];
  let last = 0;
  for (const match of text.matchAll(wikilinkPattern)) {
    const target = (match[1] ?? '').trim();
    if (target === '') continue;
    if (match.index > last) parts.push({ text: text.slice(last, match.index) });
    parts.push({ target, label: (match[2] ?? '').trim() || target });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
};

export type DiffLineKind = 'add' | 'remove' | 'context' | 'hunk' | 'meta';
export type DiffLine = { kind: DiffLineKind; text: string };

export const parseUnifiedDiff = (diff: string): DiffLine[] => {
  if (diff === '') return [];
  const lines = diff.replace(/\n$/, '').split('\n');
  let inHunk = false;
  return lines.map((line): DiffLine => {
    if (line.startsWith('@@')) {
      inHunk = true;
      return { kind: 'hunk', text: line };
    }
    if (!inHunk && (line.startsWith('+++') || line.startsWith('---') || line.startsWith('diff ') || line.startsWith('index '))) return { kind: 'meta', text: line };
    if (line.startsWith('+')) return { kind: 'add', text: line.slice(1) };
    if (line.startsWith('-')) return { kind: 'remove', text: line.slice(1) };
    return { kind: 'context', text: line.startsWith(' ') ? line.slice(1) : line };
  });
};

export const themes = ['system', 'light', 'dark'] as const;
export const densities = ['comfortable', 'compact'] as const;
export const localeCodes = ['en', 'es'] as const;

export type Settings = {
  theme: (typeof themes)[number];
  density: (typeof densities)[number];
  locale: (typeof localeCodes)[number];
};

export const defaultSettings: Settings = { theme: 'system', density: 'comfortable', locale: 'en' };

const pick = <T extends string>(allowed: readonly T[], value: unknown, fallback: T): T =>
  typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;

export const parseSettings = (raw: string | null): Settings => {
  try {
    const parsed: unknown = raw === null ? {} : JSON.parse(raw);
    const record = typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : {};
    return {
      theme: pick(themes, record.theme, defaultSettings.theme),
      density: pick(densities, record.density, defaultSettings.density),
      locale: pick(localeCodes, record.locale, defaultSettings.locale),
    };
  } catch {
    return defaultSettings;
  }
};
