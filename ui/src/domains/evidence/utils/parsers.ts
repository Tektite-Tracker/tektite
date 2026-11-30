import * as z from 'zod';

const results = ['passing', 'failing'] as const;
const text = z.string().trim().min(1);

const evidenceSearchSchema = z.object({
  ticket: text.optional().catch(undefined),
  spec: text.optional().catch(undefined),
  result: z.enum(results).optional().catch(undefined),
});

export type EvidenceFilters = z.infer<typeof evidenceSearchSchema>;

export const parseEvidenceSearch = (search: Record<string, unknown>): EvidenceFilters =>
  evidenceSearchSchema.parse(search);

export const hasEvidenceFilters = (filters: EvidenceFilters) =>
  Object.values(filters).some((value) => value !== undefined);
