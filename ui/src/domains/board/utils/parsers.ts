import * as z from 'zod';

const text = z.string().trim().min(1);
const flag = z
  .union([z.boolean(), z.literal('true')])
  .transform((value) => (value === true || value === 'true' ? true : undefined));

const boardSearchSchema = z.object({
  under: text.optional().catch(undefined),
  dropped: flag.optional().catch(undefined),
});

export type BoardFilters = z.infer<typeof boardSearchSchema>;

export const parseBoardSearch = (search: Record<string, unknown>): BoardFilters => boardSearchSchema.parse(search);

export const toBoardSearch = (filters: BoardFilters): Record<string, string | boolean | undefined> => ({
  under: filters.under,
  dropped: filters.dropped ? true : undefined,
});

export const hasBoardFilters = (filters: BoardFilters) => filters.under !== undefined || filters.dropped === true;

export const cardType = 'application/x-tektite-card';

const draggedCardSchema = z.object({ ref: text });

export const encodeCard = (ref: string): string => JSON.stringify({ ref });

export const parseDraggedCard = (payload: string): string | null => {
  try {
    const parsed = draggedCardSchema.safeParse(JSON.parse(payload));
    return parsed.success ? parsed.data.ref : null;
  } catch {
    return null;
  }
};
