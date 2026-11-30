import * as z from 'zod';
import { zResult } from '@/shared/api/generated/zod.gen';
import { requiredText } from '@/shared/utils/form';

const gateSchema = zResult.transform((gate) => ({ ...gate, items: gate.items ?? [] }));

export type Gate = z.infer<typeof gateSchema>;

export const parseGates = (value: unknown): Gate[] => {
  const parsed = z.array(gateSchema).safeParse(value);
  return parsed.success ? parsed.data : [];
};

export const wikilinkScheme = 'wikilink:';

export const parseWikilinkTarget = (url: string | undefined): string | null =>
  url?.startsWith(wikilinkScheme) ? decodeURIComponent(url.slice(wikilinkScheme.length)) : null;

export type WikilinkPart = { text: string; link: { target: string; label: string } | null };

const wikilinkPattern = /\[\[([^\][|#\n]+)(?:#[^\][|\n]*)?(?:\|([^\][\n]*))?\]\]/g;

export const splitWikilinks = (text: string): WikilinkPart[] => {
  const parts: WikilinkPart[] = [];
  let last = 0;
  for (const match of text.matchAll(wikilinkPattern)) {
    const target = (match[1] ?? '').trim();
    if (target !== '') {
      if (match.index > last) parts.push({ text: text.slice(last, match.index), link: null });
      parts.push({ text: match[0], link: { target, label: (match[2] ?? '').trim() || target } });
      last = match.index + match[0].length;
    }
  }
  if (last < text.length) parts.push({ text: text.slice(last), link: null });
  return parts;
};

const noteFormSchema = z.object({ text: requiredText });
const linkFormSchema = z.object({ rel: requiredText, target: requiredText });

export const parseNoteForm = (value: unknown) => noteFormSchema.safeParse(value);
export const parseLinkForm = (value: unknown) => linkFormSchema.safeParse(value);
