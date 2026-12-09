/*
 * Build-time access to data/cities.json for the route loaders.
 *
 * The .server suffix keeps this module, and the whole city file, out of the
 * browser bundle: loaders run once while the pages are prerendered, and each
 * page receives only the slice of data it shows.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DEFAULT_WEIGHTS } from './criteria';
import { rankCities } from './ranking';
import type { CitiesFile, CompactCity, EuCity, PlCity, Scope } from './types';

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
  costs: {
    voivodeship: city.details.voivodeship,
    petrol: city.details.petrol,
    busTicket: city.details.busTicket,
  },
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

export type HeroSummary = {
  scope: Scope;
  count: number;
  countries: number;
  topScores: number[];
  sourcesOk: number;
  asOf: string | null;
  top: { slug: string; plSlug: string | null; name: string; score: number } | null;
};

export const heroSummary = (): HeroSummary => {
  const data = loadCities();
  const scope: Scope = data.pl.length > 0 ? 'pl' : 'eu';
  const cities = scope === 'pl' ? data.pl.map(compactPl) : data.eu.map(compactEu);
  const ranked = rankCities(cities, scope, DEFAULT_WEIGHTS, 'big').filter((r) => r.enoughData);
  const first = ranked[0];
  const stamps =
    scope === 'pl'
      ? [data.sources.gus?.fetchedAt]
      : Object.values(data.sources.eurostat?.tables ?? {}).map((table) => table.updated);
  const asOf =
    stamps
      .filter((stamp): stamp is string => Boolean(stamp))
      .sort()
      .at(-1) ??
    (scope === 'pl' ? data.sources.gus?.fetchedAt : data.sources.eurostat?.fetchedAt) ??
    null;
  return {
    scope,
    count: ranked.length,
    countries: new Set(cities.map((city) => city.country)).size,
    topScores: ranked.slice(0, 5).map((r) => Math.round(r.score)),
    sourcesOk: Object.values(data.sources).filter(Boolean).length,
    asOf,
    top: first
      ? {
          slug: first.city.slug,
          plSlug: first.city.plSlug ?? null,
          name: first.city.name,
          score: first.score,
        }
      : null,
  };
};

export type ImageCredit = {
  file: string;
  title: string;
  author: string;
  source: string;
  licence: string;
  licenceUrl: string;
  changes: string;
};

export const loadCredits = (): ImageCredit[] =>
  JSON.parse(readFileSync(join(process.cwd(), 'public', 'credits.json'), 'utf8')) as ImageCredit[];
