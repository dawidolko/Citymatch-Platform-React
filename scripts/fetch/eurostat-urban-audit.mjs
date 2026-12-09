/*
 * Eurostat Urban Audit job: European cities on one scale.
 *
 * Reads the Urban Audit city tables (urb_cpop1, urb_cpopstr, urb_clma, urb_cenv,
 * urb_ctran, urb_clivcon) from the keyless Eurostat dissemination API, keeps
 * cities only (codes such as PL001C, not greater cities or functional urban
 * areas) and stores, for each indicator, the newest value with its year. It
 * also reads the price level index of actual individual consumption per
 * country (prc_ppp_ind, EU27_2020 = 100), the country-level measure of living
 * costs. One request per table, seven in total, far inside the API's limits.
 *
 * Output: data/eurostat-urban-audit.json. Source: Eurostat, reuse with
 * attribution under the Commission's reuse policy.
 */

import { assertShape, fetchJson, log, runJob, sleep, writeSnapshot } from './lib/common.mjs';

const JOB = 'eurostat';
const BASE = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data';

export const TABLES = {
  urb_cpop1: ['DE1001V'],
  urb_cpopstr: ['DE1073V', 'DE1060I'],
  urb_clma: ['EC1020I'],
  urb_cenv: ['EN1002V', 'EN1003V', 'EN1004V', 'EN2026V', 'EN2027V'],
  urb_ctran: ['TT1019V'],
  urb_clivcon: ['SA1053V', 'EC3039V'],
};

const PRICE_LEVEL = 'prc_ppp_ind?na_item=PLI_EU27_2020&ppp_cat=A01';

const CITY_CODE = /^[A-Z]{2}\d{3}C\d?$/;

export const parseJsonStat = (doc) => {
  assertShape(Array.isArray(doc.id) && Array.isArray(doc.size), 'JSON-stat id/size missing');
  assertShape(doc.id.includes('cities') && doc.id.includes('indic_ur'), 'dimensions changed');
  const categories = doc.id.map((dim) => {
    const index = doc.dimension[dim].category.index;
    return Object.keys(index).sort((a, b) => index[a] - index[b]);
  });
  const strides = doc.size.map((_, i) => doc.size.slice(i + 1).reduce((a, b) => a * b, 1));
  const pos = Object.fromEntries(doc.id.map((dim, i) => [dim, i]));
  const rows = [];
  for (const [flat, value] of Object.entries(doc.value ?? {})) {
    const key = Number(flat);
    const at = (dim) =>
      categories[pos[dim]][Math.floor(key / strides[pos[dim]]) % doc.size[pos[dim]]];
    rows.push({ city: at('cities'), indicator: at('indic_ur'), year: Number(at('time')), value });
  }
  return {
    rows,
    cityLabels: doc.dimension.cities.category.label,
    indicatorLabels: doc.dimension.indic_ur.category.label,
    updated: doc.updated ?? null,
  };
};

export const parsePriceLevels = (doc) => {
  assertShape(Array.isArray(doc.id) && doc.id.includes('geo'), 'prc_ppp_ind dimensions changed');
  const categories = doc.id.map((dim) => {
    const index = doc.dimension[dim].category.index;
    return Object.keys(index).sort((a, b) => index[a] - index[b]);
  });
  const strides = doc.size.map((_, i) => doc.size.slice(i + 1).reduce((a, b) => a * b, 1));
  const pos = Object.fromEntries(doc.id.map((dim, i) => [dim, i]));
  const countries = {};
  for (const [flat, value] of Object.entries(doc.value ?? {})) {
    if (value === null || !Number.isFinite(value)) continue;
    const key = Number(flat);
    const at = (dim) =>
      categories[pos[dim]][Math.floor(key / strides[pos[dim]]) % doc.size[pos[dim]]];
    const geo = at('geo');
    const year = Number(at('time'));
    if (!/^[A-Z]{2}$/.test(geo)) continue;
    if (!countries[geo] || year > countries[geo].year) countries[geo] = { value, year };
  }
  return countries;
};

const main = async () => {
  const cities = {};
  const indicators = {};
  const tables = {};
  for (const [table, codes] of Object.entries(TABLES)) {
    const query = codes.map((code) => `indic_ur=${code}`).join('&');
    const url = `${BASE}/${table}?format=JSON&lang=EN&${query}&sinceTimePeriod=2004`;
    log(JOB, `reading ${table} (${codes.join(', ')})`);
    const parsed = parseJsonStat(await fetchJson(url, { job: JOB }));
    tables[table] = { updated: parsed.updated };
    for (const code of codes) {
      assertShape(parsed.indicatorLabels[code], `${table} has no indicator ${code}`);
      indicators[code] = { label: parsed.indicatorLabels[code], table };
    }
    for (const row of parsed.rows) {
      if (!CITY_CODE.test(row.city) || row.value === null || !Number.isFinite(row.value)) continue;
      const city = (cities[row.city] ??= {
        name: parsed.cityLabels[row.city],
        country: row.city.slice(0, 2),
        values: {},
      });
      const current = city.values[row.indicator];
      if (!current || row.year > current.year) {
        city.values[row.indicator] = { value: row.value, year: row.year };
      }
    }
    await sleep(1_000);
  }
  const count = Object.keys(cities).length;
  assertShape(count > 500, `only ${count} cities came back`);
  log(JOB, 'reading prc_ppp_ind (price level index, actual individual consumption)');
  const levelDoc = await fetchJson(
    `${BASE}/${PRICE_LEVEL}&format=JSON&lang=EN&sinceTimePeriod=2015`,
    {
      job: JOB,
    },
  );
  const priceLevels = parsePriceLevels(levelDoc);
  assertShape(
    Object.keys(priceLevels).length >= 27,
    'price level index missing for most countries',
  );
  tables.prc_ppp_ind = { updated: levelDoc.updated ?? null };
  const file = writeSnapshot('eurostat-urban-audit', {
    source: 'Eurostat, Urban Audit (cities and greater cities)',
    sourceUrl: 'https://ec.europa.eu/eurostat/web/cities/database',
    licence: 'Eurostat reuse policy, attribution required',
    fetchedAt: new Date().toISOString(),
    tables,
    indicators,
    priceLevel: {
      label: 'Price level index, actual individual consumption (EU27_2020 = 100)',
      table: 'prc_ppp_ind',
      countries: priceLevels,
    },
    cities,
  });
  log(JOB, `wrote ${count} cities to ${file}`);
};

if (import.meta.url === `file://${process.argv[1]}`) await runJob(JOB, main);
