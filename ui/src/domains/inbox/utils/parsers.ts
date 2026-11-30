import * as z from 'zod';

const kinds = ['spec', 'plan', 'ticket', 'gap', 'evidence', 'decision'] as const;

const text = z.string().trim().min(1);

const csv = z
  .string()
  .transform((value) =>
    value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean),
  )
  .transform((items) => (items.length > 0 ? items : undefined));

const inboxSearchSchema = z.object({
  kind: z.enum(kinds).optional().catch(undefined),
  label: csv.optional().catch(undefined),
  under: text.optional().catch(undefined),
});

export type InboxFilters = z.infer<typeof inboxSearchSchema>;

export const parseInboxSearch = (search: Record<string, unknown>): InboxFilters => inboxSearchSchema.parse(search);

export const toInboxSearch = (filters: InboxFilters): Record<string, string | undefined> => ({
  kind: filters.kind,
  label: filters.label?.join(','),
  under: filters.under,
});

const overrideSchema = z.object({ reason: text });

export const parseOverrideForm = (values: { reason: string }) => overrideSchema.safeParse(values);
