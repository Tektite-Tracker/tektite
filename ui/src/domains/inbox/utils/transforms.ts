export const needs = ['approval', 'override', 'review'] as const;
export type Need = (typeof needs)[number];

type Waiting = { ref: string };

export type InboxRow<T extends Waiting> = { key: string; need: Need; item: T };
export type InboxGroup<T extends Waiting> = { id: Need; items: InboxRow<T>[] };

export const toInboxGroups = <T extends Waiting>(
  lists: Record<Need, ReadonlyArray<T> | null | undefined>,
): InboxGroup<T>[] =>
  needs
    .map((need) => ({
      id: need,
      items: (lists[need] ?? []).map((item) => ({ key: `${need}:${item.ref}`, need, item })),
    }))
    .filter((group) => group.items.length > 0);

export const refOfKey = (key: string | null) => (key === null ? null : key.slice(key.indexOf(':') + 1));
