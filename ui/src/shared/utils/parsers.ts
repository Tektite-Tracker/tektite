import * as z from 'zod';
import { zApiError } from '@/shared/api/generated/zod.gen';

const apiErrorSchema = zApiError.partial({ hint: true, kind: true }).extend({ message: z.string().min(1) });

export type ParsedError = { kind: string; message: string; hint: string; gates: unknown };

export const parseApiError = (error: unknown): ParsedError => {
  const parsed = apiErrorSchema.safeParse(error);
  return parsed.success
    ? { kind: parsed.data.kind ?? '', message: parsed.data.message, hint: parsed.data.hint ?? '', gates: parsed.data.gates ?? [] }
    : { kind: '', message: typeof error === 'string' ? error : '', hint: '', gates: [] };
};

const requiredTextSchema = z.string().trim().min(1);

export const parseRequiredText = (value: string): string | null => {
  const parsed = requiredTextSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
};

export type DiffLine = { text: string; mark: string; added: boolean; removed: boolean; header: boolean };

const diffMetaPrefixes = ['+++', '---', 'diff ', 'index '];

const diffLine = (text: string, mark: string, flags: Partial<Pick<DiffLine, 'added' | 'removed' | 'header'>> = {}): DiffLine => ({
  text,
  mark,
  added: false,
  removed: false,
  header: false,
  ...flags,
});

export const parseUnifiedDiff = (diff: string): DiffLine[] => {
  const lines = diff === '' ? [] : diff.replace(/\n$/, '').split('\n');
  let inHunk = false;
  return lines.map((line): DiffLine => {
    const hunk = line.startsWith('@@');
    inHunk = inHunk || hunk;
    return hunk || (!inHunk && diffMetaPrefixes.some((prefix) => line.startsWith(prefix)))
      ? diffLine(line, '', { header: true })
      : line.startsWith('+')
        ? diffLine(line.slice(1), '+', { added: true })
        : line.startsWith('-')
          ? diffLine(line.slice(1), '-', { removed: true })
          : diffLine(line.startsWith(' ') ? line.slice(1) : line, ' ');
  });
};
