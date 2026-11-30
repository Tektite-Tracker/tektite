import * as z from 'zod';

const flag = z
  .union([z.boolean(), z.literal('true')])
  .transform((value) => (value === true || value === 'true' ? true : undefined));

const healthSearchSchema = z.object({ stale: flag.optional().catch(undefined) });

export type HealthSearch = z.infer<typeof healthSearchSchema>;

export const parseHealthSearch = (search: Record<string, unknown>): HealthSearch => healthSearchSchema.parse(search);
