/*
 * Aligns the source snapshots in data/ into one city list: data/cities.json.
 *
 * Polish cities are the 66 cities with county rights from GUS BDL; each is
 * joined by name to its NBP prices, its GIOŚ air statistics and its Eurostat
 * Urban Audit record. European cities are the Urban Audit cities. Every value
 * is stored as [value, year] (or [value, quarter] for NBP), so the site can
 * always show where and when a number comes from. No value is computed here
 * except the GIOŚ town mean, which the air job already averaged.
 *
 * It also writes public/data/europe.json, the compact European list that the
 * ranking loads in the browser when the reader switches to Europe.
 */

import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { DATA_DIR, ROOT } from './fetch/lib/common.mjs';

const read = (name) => {
  const file = join(DATA_DIR, `${name}.json`);
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
};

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

const latest = (series) => {
  const last = series?.at(-1);
  return last ? [last.value, last.year] : null;
};

const fromEu = (entry) => (entry ? [entry.value, entry.year] : null);

const ISO = { EL: 'GR', UK: 'GB' };

const gus = read('gus-bdl');
const eurostat = read('eurostat-urban-audit');
const nbp = read('nbp-housing');
const gios = read('gios-air');

const euByName = new Map();
for (const [code, city] of Object.entries(eurostat?.cities ?? {})) {
  if (city.country === 'PL') euByName.set(normalise(city.name), code);
}
const nbpByName = new Map(
  Object.entries(nbp?.cities ?? {}).map(([name, v]) => [normalise(name), v]),
);
const giosByName = new Map(
  Object.entries(gios?.towns ?? {}).map(([name, v]) => [normalise(name), v]),
);

const nbpLatest = (series) => {
  const last = series?.at(-1);
  return last ? [last.value, last.quarter] : null;
};

const pl = Object.values(gus?.cities ?? {})
  .map((city) => {
    const key = normalise(city.name);
    const uaCode = euByName.get(key) ?? null;
    const ua = uaCode ? eurostat.cities[uaCode].values : {};
    const air = giosByName.get(key);
    const prices = nbpByName.get(key);
    return {
      slug: slugify(city.name),
      name: city.name,
      uaCode,
      values: {
        pay: latest(city.values.wage),
        housing: latest(city.values.housingPrice),
        air: latest(air?.pm25),
        age: latest(city.values.postWorkingShare),
        climate: fromEu(ua.EN1002V),
        size: latest(city.values.population),
        jobs: latest(city.values.unemployment),
        commute: null,
      },
      details: {
        density: latest(city.values.density),
        dwellings: latest(city.values.dwellings),
        wageHistory: (city.values.wage ?? []).map((v) => [v.value, v.year]),
        priceHistory: (city.values.housingPrice ?? []).map((v) => [v.value, v.year]),
        pm10: latest(air?.pm10),
        no2: latest(air?.no2),
        pm25Stations: air?.pm25?.at(-1)?.stations ?? null,
        medianAge: fromEu(ua.DE1073V),
        warmest: fromEu(ua.EN1003V),
        coldest: fromEu(ua.EN1004V),
        nbp: prices
          ? {
              secondaryTransaction: nbpLatest(prices.secondary?.transaction),
              secondaryOffer: nbpLatest(prices.secondary?.offer),
              primaryTransaction: nbpLatest(prices.primary?.transaction),
              primaryOffer: nbpLatest(prices.primary?.offer),
              history: (prices.secondary?.transaction ?? []).map((v) => [v.value, v.quarter]),
            }
          : null,
      },
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name, 'pl'));

const plSlugByUa = new Map(pl.filter((c) => c.uaCode).map((c) => [c.uaCode, c.slug]));

const eu = Object.entries(eurostat?.cities ?? {})
  .map(([code, city]) => {
    const v = city.values;
    return {
      slug: `${slugify(city.name)}-${city.country.toLowerCase()}`,
      code,
      name: city.name,
      country: ISO[city.country] ?? city.country,
      plSlug: plSlugByUa.get(code) ?? null,
      values: {
        pay: fromEu(v.EC3039V),
        housing: fromEu(v.SA1053V),
        air: fromEu(v.EN2027V),
        age: fromEu(v.DE1073V),
        climate: fromEu(v.EN1002V),
        size: fromEu(v.DE1001V),
        jobs: fromEu(v.EC1020I),
        commute: fromEu(v.TT1019V),
      },
      details: {
        warmest: fromEu(v.EN1003V),
        coldest: fromEu(v.EN1004V),
        no2: fromEu(v.EN2026V),
      },
    };
  })
  .filter((city) => city.values.size && Object.values(city.values).filter(Boolean).length >= 3)
  .sort((a, b) => a.name.localeCompare(b.name, 'en'));

const seen = new Set();
for (const city of [...pl, ...eu]) {
  if (seen.has(city.slug)) city.slug = `${city.slug}-${(city.code ?? 'pl').toLowerCase()}`;
  seen.add(city.slug);
}

const sources = {
  gus: gus ? { fetchedAt: gus.fetchedAt, variables: gus.variables } : null,
  eurostat: eurostat ? { fetchedAt: eurostat.fetchedAt, tables: eurostat.tables } : null,
  nbp: nbp
    ? { fetchedAt: nbp.fetchedAt, publishedAt: nbp.publishedAt, latestQuarter: nbp.latestQuarter }
    : null,
  gios: gios ? { fetchedAt: gios.fetchedAt } : null,
};

const output = { generatedAt: new Date().toISOString(), sources, pl, eu };
writeFileSync(join(DATA_DIR, 'cities.json'), `${JSON.stringify(output)}\n`);

const publicData = join(ROOT, 'public', 'data');
mkdirSync(publicData, { recursive: true });
writeFileSync(
  join(publicData, 'europe.json'),
  JSON.stringify(
    eu.map(({ slug, name, country, plSlug, values }) => ({ slug, name, country, plSlug, values })),
  ),
);

console.log(
  `[cities] ${pl.length} Polish cities (${pl.filter((c) => c.uaCode).length} matched to Urban Audit, ` +
    `${pl.filter((c) => c.details.nbp).length} with NBP prices, ${pl.filter((c) => c.values.air).length} with GIOŚ PM2.5), ` +
    `${eu.length} European cities`,
);
