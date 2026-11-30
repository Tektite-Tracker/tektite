import { t } from '@lingui/core/macro';
import * as z from 'zod';
import { i18n } from '@/shared/i18n/i18n';
import { requiredText } from '@/shared/utils/form';

const text = z.string().trim().min(1);
const flag = z
  .union([z.boolean(), z.literal('true')])
  .transform((value) => (value === true || value === 'true' ? true : undefined));

const gapsSearchSchema = z.object({
  under: text.optional().catch(undefined),
  closed: flag.optional().catch(undefined),
});

export type GapsFilters = z.infer<typeof gapsSearchSchema>;

export const parseGapsSearch = (search: Record<string, unknown>): GapsFilters => gapsSearchSchema.parse(search);

export const toGapsSearch = (filters: GapsFilters): Record<string, string | boolean | undefined> => ({
  under: filters.under,
  closed: filters.closed ? true : undefined,
});

export const hasGapsFilters = (filters: GapsFilters) => filters.under !== undefined || filters.closed === true;

export const closeItemSchema = z.object({
  evidence: z
    .string()
    .trim()
    .min(1, { error: () => i18n._(t`Passing evidence for that node is required`) }),
});

export const parseCloseItem = (values: unknown): string | null => {
  const parsed = closeItemSchema.safeParse(values);
  return parsed.success ? parsed.data.evidence : null;
};

export const createGapSchema = z.object({ parent: requiredText, title: requiredText });

export const parseCreateGap = (values: unknown) => createGapSchema.safeParse(values);
