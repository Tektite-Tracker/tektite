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
