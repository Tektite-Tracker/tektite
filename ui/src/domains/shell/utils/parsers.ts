import * as z from 'zod';

const changeSchema = z.object({
  refs: z.array(z.string()).catch([]),
  changed: z.array(z.string()).catch([]),
});

export type Change = z.infer<typeof changeSchema>;

export const parseChange = (data: string): Change => {
  try {
    return changeSchema.catch({ refs: [], changed: [] }).parse(JSON.parse(data));
  } catch {
    return { refs: [], changed: [] };
  }
};

const collapsedSchema = z
  .enum(['true', 'false'])
  .transform((value) => value === 'true')
  .catch(false);

export const parseCollapsed = (raw: string | null): boolean => collapsedSchema.parse(raw);

export const themes = ['system', 'light', 'dark'] as const;
export const densities = ['comfortable', 'compact'] as const;
export const localeCodes = ['en', 'es'] as const;

const settingsSchema = z.object({
  theme: z.enum(themes).catch('system'),
  density: z.enum(densities).catch('comfortable'),
  locale: z.enum(localeCodes).catch('en'),
});

export type Settings = z.infer<typeof settingsSchema>;

export const defaultSettings: Settings = { theme: 'system', density: 'comfortable', locale: 'en' };

export const parseSettings = (raw: string | null): Settings => {
  try {
    const parsed = settingsSchema.safeParse(raw === null ? {} : JSON.parse(raw));
    return parsed.success ? parsed.data : defaultSettings;
  } catch {
    return defaultSettings;
  }
};
