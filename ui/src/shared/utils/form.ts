import { t } from '@lingui/core/macro';
import * as z from 'zod';
import { i18n } from '@/shared/i18n/i18n';

export const requiredText = z
  .string()
  .trim()
  .min(1, { error: () => i18n._(t`This field is required`) });

export const fieldErrors = <T>(result: z.ZodSafeParseResult<T>): Record<string, string[] | undefined> =>
  result.success ? {} : z.flattenError(result.error).fieldErrors;

export const textFormSchema = z.object({ text: requiredText });

export const parseTextForm = (values: unknown): string | null => {
  const parsed = textFormSchema.safeParse(values);
  return parsed.success ? parsed.data.text : null;
};

const issueSchema = z.object({ message: z.string() });

export const selectFieldMessage = (errors: readonly unknown[]): string | undefined =>
  errors
    .map((error) => issueSchema.safeParse(error))
    .flatMap((parsed) => (parsed.success ? [parsed.data.message] : []))
    .join(', ') || undefined;

export const blankToUndefined = (value: string): string | undefined => {
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
};

export const splitList = (value: string): string[] | undefined => {
  const items = value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  return items.length > 0 ? items : undefined;
};

export const joinList = (items: unknown): string => (Array.isArray(items) ? items.join(',') : '');

export const nonEmpty = <T>(items: readonly T[]): T[] | undefined => (items.length > 0 ? [...items] : undefined);

export const plainOptions = (values: readonly string[]): Array<{ value: string; label: string }> =>
  values.map((value) => ({ value, label: value }));
