/*
 * Name matching shared by the city builder and the tests: folds Polish letters,
 * accents and punctuation so one city is recognised across the sources.
 */

export const normalise = (name) =>
  String(name)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ł/g, 'l')
    .replace(/Ł/g, 'L')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

export const slugify = (name) => normalise(name).replace(/ /g, '-');
