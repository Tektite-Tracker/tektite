import * as z from 'zod';

export const requiredText = z.string().trim().min(1);

export const fieldErrors = <T>(result: z.ZodSafeParseResult<T>): Record<string, string[] | undefined> =>
  result.success ? {} : z.flattenError(result.error).fieldErrors;
