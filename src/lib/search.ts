/*
 * City search shared by the picker, the search with suggestions and the ranking.
 *
 * Accents are folded, so "lodz" finds Łódź and "malaga" finds Málaga, and the
 * best match comes first: the exact name, then a name that starts with the
 * typed words, then a later word that starts with them, then a match anywhere.
 * Cities on the same level keep the order they came in.
 */

export type Named = { name: string };

export const fold = (text: string) =>
  text
    .toLowerCase()
    .replace(/ł/g, 'l')
    .replace(/ø/g, 'o')
    .replace(/đ/g, 'd')
    .replace(/ß/g, 'ss')
    .replace(/æ/g, 'ae')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export const matchLevel = (name: string, needle: string) => {
  const text = fold(name);
  if (text === needle) return 0;
  if (text.startsWith(needle)) return 1;
  if (text.split(/[\s\-/(,]+/).some((word) => word.startsWith(needle))) return 2;
  return text.includes(needle) ? 3 : -1;
};

export const searchByName = <T extends Named>(list: T[], query: string): T[] => {
  const needle = fold(query);
  if (!needle) return list;
  return list
    .map((item) => ({ item, level: matchLevel(item.name, needle) }))
    .filter((entry) => entry.level >= 0)
    .sort((a, b) => a.level - b.level)
    .map((entry) => entry.item);
};
