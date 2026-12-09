/*
 * Name matching shared by the city builder and the tests: folds Polish letters,
 * accents and punctuation so one city is recognised across the sources, and
 * drops the period GUS appends to a unit whose borders changed ("Wałbrzych od
 * 2013").
 */

export const withoutPeriod = (name) =>
  String(name)
    .replace(/\s+(od|do)\s+\d{4}$/i, '')
    .trim();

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
