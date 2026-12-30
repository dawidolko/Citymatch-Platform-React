/*
 * Sorting of the tables: which column, in which direction, and what a press on
 * a header does. A press on another column starts with that column's useful end
 * (the highest pay, the lowest price), a second press turns it round. Rows
 * without a value always go last, in both directions, and ties are settled by
 * name.
 */

export type SortDirection = 'ascending' | 'descending';

export type Sort<K extends string> = { key: K; direction: SortDirection };

export const nextSort = <K extends string>(
  current: Sort<K>,
  key: K,
  first: SortDirection,
): Sort<K> => {
  if (current.key !== key) return { key, direction: first };
  return { key, direction: current.direction === 'ascending' ? 'descending' : 'ascending' };
};

export const sortRows = <T extends { name: string }>(
  rows: T[],
  valueOf: (row: T) => number | string | null,
  direction: SortDirection,
  locale: string,
): T[] => {
  const sign = direction === 'ascending' ? 1 : -1;
  return [...rows].sort((a, b) => {
    const x = valueOf(a);
    const y = valueOf(b);
    if (x === null || y === null) {
      return Number(x === null) - Number(y === null) || a.name.localeCompare(b.name, locale);
    }
    const order =
      typeof x === 'string' || typeof y === 'string'
        ? String(x).localeCompare(String(y), locale)
        : x - y;
    return order * sign || a.name.localeCompare(b.name, locale);
  });
};

export const sortToText = <K extends string>(sort: Sort<K>) => `${sort.key}:${sort.direction}`;

export const sortFromText = <K extends string>(text: string): Sort<K> => {
  const [key, direction] = text.split(':');
  return { key: key as K, direction: direction === 'descending' ? 'descending' : 'ascending' };
};
