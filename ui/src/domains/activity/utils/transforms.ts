import type { EventItem } from '@/shared/api/generated/types.gen';

export const toEntries = (pages: ReadonlyArray<{ events?: ReadonlyArray<EventItem> | null }>): EventItem[] => {
  const seen = new Set<string>();
  return pages
    .flatMap((page) => page.events ?? [])
    .filter((event) => {
      const fresh = !seen.has(event.id);
      seen.add(event.id);
      return fresh;
    });
};
