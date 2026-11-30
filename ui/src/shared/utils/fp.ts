export type Predicate<T> = (value: T) => boolean;

export const not =
  <T>(predicate: Predicate<T>): Predicate<T> =>
  (value) =>
    !predicate(value);

export const and =
  <T>(...predicates: Predicate<T>[]): Predicate<T> =>
  (value) =>
    predicates.every((predicate) => predicate(value));

export const or =
  <T>(...predicates: Predicate<T>[]): Predicate<T> =>
  (value) =>
    predicates.some((predicate) => predicate(value));

export const partition = <T>(items: readonly T[], predicate: Predicate<T>): [T[], T[]] => [
  items.filter(predicate),
  items.filter(not(predicate)),
];

export const chunks = <T>(items: readonly T[], size: number): T[][] =>
  size > 0
    ? Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
        items.slice(index * size, (index + 1) * size),
      )
    : [];

export const pipe =
  <T>(...steps: Array<(value: T) => T>) =>
  (value: T): T =>
    steps.reduce((current, step) => step(current), value);
