import * as z from 'zod';

const policySearchSchema = z.object({ node: z.string().trim().min(1).optional().catch(undefined) });

export type PolicySearch = z.infer<typeof policySearchSchema>;

export const parsePolicySearch = (search: Record<string, unknown>): PolicySearch => policySearchSchema.parse(search);
