import * as z from 'zod';

const requiredTextSchema = z.string().trim().min(1);

export const parseRequiredText = (value: string): string | null => {
  const parsed = requiredTextSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
};
