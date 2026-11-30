import * as z from 'zod';

export const requiredText = z.string().trim().min(1);

export const fieldErrors = <T>(result: z.ZodSafeParseResult<T>): Record<string, string[] | undefined> =>
  result.success ? {} : z.flattenError(result.error).fieldErrors;

const textFormSchema = z.object({ text: requiredText });

export const parseTextForm = (values: unknown): string | null => {
  const parsed = textFormSchema.safeParse(values);
  return parsed.success ? parsed.data.text : null;
};

export const validateRequired = (message: string) => (value: string) =>
  requiredText.safeParse(value).success ? null : message;
