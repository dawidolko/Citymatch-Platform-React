/*
 * Build-time access to data/cities.json for the route loaders.
 *
 * The .server suffix keeps this module, and the whole city file, out of the
 * browser bundle: loaders run once while the pages are prerendered, and each
 * page receives only the slice of data it shows.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { CitiesFile, CompactCity, EuCity, PlCity } from './types';

let cache: CitiesFile | null = null;

export const loadCities = (): CitiesFile => {
  cache ??= JSON.parse(
    readFileSync(join(process.cwd(), 'data', 'cities.json'), 'utf8'),
  ) as CitiesFile;
  return cache;
};

export const compactPl = (city: PlCity): CompactCity => ({
  slug: city.slug,
  name: city.name,
  country: 'PL',
  plSlug: city.slug,
  values: city.values,
});

export const compactEu = (city: EuCity): CompactCity => ({
  slug: city.slug,
  name: city.name,
  country: city.country,
  plSlug: city.plSlug,
  values: city.values,
});

export const findCity = (slug: string) => {
  const data = loadCities();
  const pl = data.pl.find((c) => c.slug === slug);
  if (pl)
    return { kind: 'pl' as const, city: pl, eu: data.eu.find((e) => e.plSlug === slug) ?? null };
  const eu = data.eu.find((c) => c.slug === slug && !c.plSlug);
  return eu ? { kind: 'eu' as const, city: eu, eu } : null;
};
