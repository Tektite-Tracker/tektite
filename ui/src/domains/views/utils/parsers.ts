import * as z from 'zod';

export const viewScreens = ['work', 'board', 'inbox'] as const;

const searchValue = z.union([z.string(), z.boolean()]);

const viewSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1),
  screen: z.enum(viewScreens),
  search: z.record(z.string(), searchValue),
});

export type View = z.infer<typeof viewSchema>;
export type ViewScreen = (typeof viewScreens)[number];
export type ViewSearch = View['search'];

export const parseViews = (raw: string | null): View[] => {
  const parsed = z.array(z.unknown()).safeParse(parseJson(raw));
  return parsed.success
    ? parsed.data.flatMap((item) => {
        const view = viewSchema.safeParse(item);
        return view.success ? [view.data] : [];
      })
    : [];
};

function parseJson(raw: string | null): unknown {
  try {
    return raw === null ? [] : JSON.parse(raw);
  } catch {
    return [];
  }
}

export const serializeViews = (views: readonly View[]): string => JSON.stringify(views);

export const nameSchema = z.string().trim().min(1);

export const toViewSearch = (search: Record<string, string | boolean | undefined>): ViewSearch =>
  Object.fromEntries(
    Object.entries(search).filter((entry): entry is [string, string | boolean] => entry[1] !== undefined),
  );
