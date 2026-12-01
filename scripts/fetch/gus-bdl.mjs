/*
 * GUS BDL job: pay, population, age, density, jobs and flat prices for the
 * Polish cities with county rights (miasta na prawach powiatu).
 *
 * Reads Statistics Poland's Local Data Bank API (bdl.stat.gov.pl/api/v1). The
 * API works without a key at lower limits; when GUS_BDL_API_KEY is set it is
 * sent as X-ClientId and never printed. Each variable is read at county level
 * (unit-level 5) for its three newest years, which takes about forty requests,
 * one every 1.5 seconds, well inside the anonymous 100 per 15 minutes.
 *
 * Output: data/gus-bdl.json. Source: GUS, Bank Danych Lokalnych, open data
 * with attribution.
 */

import { assertShape, fetchJson, log, runJob, sleep, writeSnapshot } from './lib/common.mjs';

const JOB = 'gus';
const BASE = 'https://bdl.stat.gov.pl/api/v1';
const PAUSE_MS = 1_500;
const YEARS_KEPT = 3;

export const VARIABLES = {
  wage: { id: 64428, label: 'Average monthly gross wage', unit: 'PLN' },
  population: { id: 72305, label: 'Population, 31 December', unit: 'persons' },
  postWorkingShare: { id: 60565, label: 'Share of population in post-working age', unit: '%' },
  density: { id: 60559, label: 'Population per km²', unit: 'persons/km²' },
  unemployment: { id: 60270, label: 'Registered unemployment rate', unit: '%' },
  dwellings: { id: 747060, label: 'Dwellings completed per 1000 population', unit: 'per 1000' },
};

const PRICE_SUBJECT = 'P3787';

const headers = () => {
  const key = process.env.GUS_BDL_API_KEY?.trim();
  return key ? { 'X-ClientId': key } : {};
};

const get = async (path) => {
  const url = `${BASE}${path}${path.includes('?') ? '&' : '?'}format=json&lang=pl`;
  const body = await fetchJson(url, { headers: headers(), job: JOB });
  await sleep(PAUSE_MS);
  return body;
};

export const isCityCounty = (name) => /^Powiat m\.\s?(st\.\s?)?/i.test(name ?? '');

export const cityName = (name) => name.replace(/^Powiat m\.\s?(st\.\s?)?/i, '').trim();

const resolvePriceVariable = async () => {
  const list = await get(`/variables?subject-id=${PRICE_SUBJECT}&page-size=100`);
  assertShape(
    Array.isArray(list.results) && list.results.length,
    `no variables in ${PRICE_SUBJECT}`,
  );
  for (const variable of list.results) {
    log(
      JOB,
      `${PRICE_SUBJECT} variable ${variable.id}: ${[variable.n1, variable.n2, variable.n3].filter(Boolean).join(' / ')}`,
    );
  }
  const pick =
    list.results.find((v) =>
      [v.n1, v.n2, v.n3].filter(Boolean).every((n) => /ogółem|razem/i.test(n)),
    ) ?? list.results[0];
  return {
    id: pick.id,
    label: 'Median price per m² of flats sold in market transactions',
    unit: 'PLN/m²',
    detail: [pick.n1, pick.n2, pick.n3].filter(Boolean).join(' / '),
  };
};

const readVariable = async (key, variable) => {
  const meta = await get(`/variables/${variable.id}`);
  assertShape(
    Array.isArray(meta.years) && meta.years.length,
    `variable ${variable.id} has no years`,
  );
  const years = meta.years.slice(-YEARS_KEPT);
  const query = years.map((year) => `year=${year}`).join('&');
  const units = {};
  let page = 0;
  let total = Infinity;
  while (page * 100 < total) {
    const body = await get(
      `/data/by-variable/${variable.id}?unit-level=5&${query}&page-size=100&page=${page}`,
    );
    assertShape(Array.isArray(body.results), `no results for variable ${variable.id}`);
    total = body.totalRecords ?? 0;
    for (const unit of body.results) {
      if (!isCityCounty(unit.name)) continue;
      const values = (unit.values ?? [])
        .filter((v) => typeof v.val === 'number')
        .map((v) => ({ year: Number(v.year), value: v.val }))
        .sort((a, b) => a.year - b.year);
      if (values.length) units[unit.id] = { name: cityName(unit.name), values };
    }
    page += 1;
  }
  log(
    JOB,
    `${key} (${variable.id}): ${Object.keys(units).length} cities, years ${years.join(', ')}`,
  );
  return { years, lastUpdate: meta.lastUpdate ?? null, units };
};

const main = async () => {
  log(
    JOB,
    process.env.GUS_BDL_API_KEY
      ? 'using the API key from GUS_BDL_API_KEY'
      : 'no key set, using the anonymous limits',
  );
  const variables = { ...VARIABLES, housingPrice: await resolvePriceVariable() };
  const cities = {};
  const meta = {};
  for (const [key, variable] of Object.entries(variables)) {
    const result = await readVariable(key, variable);
    meta[key] = { ...variable, years: result.years };
    for (const [unitId, unit] of Object.entries(result.units)) {
      const city = (cities[unitId] ??= { name: unit.name, values: {} });
      city.values[key] = unit.values;
    }
  }
  const count = Object.keys(cities).length;
  assertShape(count >= 60, `only ${count} cities with county rights came back`);
  assertShape(
    Object.values(cities).filter((c) => c.values.wage && c.values.population).length >= 60,
    'wage or population missing for most cities',
  );
  const file = writeSnapshot('gus-bdl', {
    source: 'Główny Urząd Statystyczny, Bank Danych Lokalnych',
    sourceUrl: 'https://bdl.stat.gov.pl/',
    licence: 'GUS open data, attribution required',
    fetchedAt: new Date().toISOString(),
    variables: meta,
    cities,
  });
  log(JOB, `wrote ${count} cities to ${file}`);
};

if (import.meta.url === `file://${process.argv[1]}`) await runJob(JOB, main);
