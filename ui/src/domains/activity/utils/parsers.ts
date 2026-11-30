import * as z from 'zod';

const kinds = ['spec', 'plan', 'ticket', 'gap', 'evidence', 'decision'] as const;
const text = z.string().trim().min(1);

const activitySearchSchema = z.object({
  actor: text.optional().catch(undefined),
  kind: z.enum(kinds).optional().catch(undefined),
  type: text.optional().catch(undefined),
  under: text.optional().catch(undefined),
});

export type ActivityFilters = z.infer<typeof activitySearchSchema>;

export const parseActivitySearch = (search: Record<string, unknown>): ActivityFilters =>
  activitySearchSchema.parse(search);

export const hasActivityFilters = (filters: ActivityFilters) =>
  Object.values(filters).some((value) => value !== undefined);
