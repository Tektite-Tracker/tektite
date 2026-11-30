import * as z from 'zod';

const statuses = ['active', 'review', 'blocked', 'open', 'done', 'dropped'] as const;
const kinds = ['spec', 'plan', 'ticket', 'gap', 'evidence', 'decision'] as const;
const priorities = ['critical', 'high', 'medium', 'low'] as const;

const text = z.string().trim().min(1);

const split = (value: string) =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

const nonEmpty = <T>(items: T[]) => (items.length > 0 ? items : undefined);

const labels = z.string().transform((value) => nonEmpty(split(value)));
const priorityList = z
  .string()
  .transform((value) =>
    nonEmpty(
      split(value).filter((item): item is (typeof priorities)[number] =>
        (priorities as readonly string[]).includes(item),
      ),
    ),
  );
const flag = z
  .union([z.boolean(), z.literal('true')])
  .transform((value) => (value === true || value === 'true' ? true : undefined));

const workSearchSchema = z.object({
  status: z.enum(statuses).optional().catch(undefined),
  kind: z.enum(kinds).optional().catch(undefined),
  priority: priorityList.optional().catch(undefined),
  label: labels.optional().catch(undefined),
  under: text.optional().catch(undefined),
  blocked: flag.optional().catch(undefined),
  archived: flag.optional().catch(undefined),
  superseded: flag.optional().catch(undefined),
});

export type WorkFilters = z.infer<typeof workSearchSchema>;

export const parseWorkSearch = (search: Record<string, unknown>): WorkFilters => workSearchSchema.parse(search);

export const toWorkSearch = (filters: WorkFilters): Record<string, string | boolean | undefined> => ({
  status: filters.status,
  kind: filters.kind,
  priority: filters.priority?.join(','),
  label: filters.label?.join(','),
  under: filters.under,
  blocked: filters.blocked ? true : undefined,
  archived: filters.archived ? true : undefined,
  superseded: filters.superseded ? true : undefined,
});

export const hasFilters = (filters: WorkFilters) =>
  Object.values(filters).some((value) => value !== undefined && (!Array.isArray(value) || value.length > 0));

const createTicketSchema = z.object({ title: text });

export const parseCreateTicketForm = (values: { title: string }) => createTicketSchema.safeParse(values);
