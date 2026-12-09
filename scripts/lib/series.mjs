/*
 * Series helpers shared by the city builder and the tests: a snapshot entry
 * is { value, year } where value is null when the source says "no data", and
 * these helpers keep such entries out of the newest value and the history.
 */

export const isReal = (entry) =>
  entry !== null &&
  entry !== undefined &&
  typeof entry.value === 'number' &&
  Number.isFinite(entry.value);

export const latest = (series) => {
  const last = (series ?? []).filter(isReal).at(-1);
  return last ? [last.value, last.year] : null;
};

export const history = (series) => (series ?? []).filter(isReal).map((v) => [v.value, v.year]);

export const fromEntry = (entry) => (isReal(entry) ? [entry.value, entry.year] : null);
