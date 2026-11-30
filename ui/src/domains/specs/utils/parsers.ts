import * as z from 'zod';

const flag = z
  .union([z.boolean(), z.literal('true')])
  .transform((value) => (value === true || value === 'true' ? true : undefined));

const specsSearchSchema = z.object({ archived: flag.optional().catch(undefined) });

export type SpecsSearch = z.infer<typeof specsSearchSchema>;

export const parseSpecsSearch = (search: Record<string, unknown>): SpecsSearch => specsSearchSchema.parse(search);
