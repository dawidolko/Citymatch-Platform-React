/*
 * GUS BDL job: pay, population, age, density, jobs and flat prices for the
 * Polish cities with county rights (miasta na prawach powiatu), and living
 * costs for the voivodeships they lie in.
 *
 * Reads Statistics Poland's Local Data Bank API (bdl.stat.gov.pl/api/v1)
 * anonymously, without a key. City variables are read at county level
 * (unit-level 5); the cost variables exist only per voivodeship (unit-level
 * 2): household spending per person from the Household Budget Survey and the
 * yearly average retail prices of petrol and a city bus ticket. Each variable
 * is read for its three newest years, which takes about fifty requests, one
 * every 1.5 seconds, well inside the anonymous 100 per 15 minutes; a 429 or
 * 5xx answer is retried with a growing pause (Retry-After when given).
 *
 * Every BDL value carries an attribute (attrId). Some attributes mean "no
 * data" (0: nothing published for the unit, x: confidential or not
 * applicable, "-": unit list changed, n: not published yet) and come with
 * val 0; those years are kept as null, never as a zero. Attributes that only
 * flag a real number (preliminary, methodology change, a true zero from a
 * balance, less than the presentation unit) keep the value.
 *
 * Output: data/gus-bdl.json. Source: GUS, Bank Danych Lokalnych, open data
 * with attribution.
 */

import { assertShape, fetchJson, log, runJob, sleep, writeSnapshot } from './lib/common.mjs';
import { withoutPeriod } from './lib/names.mjs';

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

export const VOIVODESHIP_VARIABLES = {
  spending: {
    id: 7737,
    label: 'Average monthly household expenditure per person (Household Budget Survey)',
    unit: 'PLN',
  },
  petrol: {
    id: 196398,
    label: 'Average retail price of unleaded petrol 95, per litre',
    unit: 'PLN',
  },
  busTicket: {
    id: 5081,
    label: 'Average retail price of a single standard city bus ticket',
    unit: 'PLN',
  },
};

const PRICE_SUBJECT = 'P3787';

export const NO_DATA_ATTRIBUTES = new Set([0, 4, 14, 15, 50, 91]);

export const bdlValue = (entry) => {
  const attr = Number(entry?.attrId ?? 1);
  if (NO_DATA_ATTRIBUTES.has(attr)) return null;
  return typeof entry?.val === 'number' && Number.isFinite(entry.val) ? entry.val : null;
};

export const toSeries = (values) =>
  (values ?? [])
    .map((v) => ({ year: Number(v.year), value: bdlValue(v) }))
    .filter((v) => Number.isInteger(v.year))
    .sort((a, b) => a.year - b.year);

const get = async (path) => {
  const url = `${BASE}${path}${path.includes('?') ? '&' : '?'}format=json&lang=pl`;
  const body = await fetchJson(url, { job: JOB });
  await sleep(PAUSE_MS);
  return body;
};

export const voivodeshipOf = (unitId) => `${String(unitId).slice(0, 4)}00000000`;

export const isCityCounty = (name) => /^Powiat m\.\s?(st\.\s?)?/i.test(name ?? '');

export const cityName = (name) => withoutPeriod(name.replace(/^Powiat m\.\s?(st\.\s?)?/i, ''));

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

const readVariable = async (key, variable, level = 5) => {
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
      `/data/by-variable/${variable.id}?unit-level=${level}&${query}&page-size=100&page=${page}`,
    );
    assertShape(Array.isArray(body.results), `no results for variable ${variable.id}`);
    total = body.totalRecords ?? 0;
    for (const unit of body.results) {
      if (level === 5 && !isCityCounty(unit.name)) continue;
      const values = toSeries(unit.values);
      if (values.some((v) => v.value !== null)) {
        units[unit.id] = {
          name: level === 5 ? cityName(unit.name) : unit.name.toLowerCase(),
          values,
        };
      }
    }
    page += 1;
  }
  log(
    JOB,
    `${key} (${variable.id}): ${Object.keys(units).length} units at level ${level}, years ${years.join(', ')}`,
  );
  return { years, lastUpdate: meta.lastUpdate ?? null, units };
};

const main = async () => {
  log(JOB, 'anonymous access, one request every 1.5 s');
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
  const voivodeships = {};
  const voivodeshipMeta = {};
  for (const [key, variable] of Object.entries(VOIVODESHIP_VARIABLES)) {
    const result = await readVariable(key, variable, 2);
    voivodeshipMeta[key] = { ...variable, level: 'voivodeship', years: result.years };
    for (const [unitId, unit] of Object.entries(result.units)) {
      const region = (voivodeships[unitId] ??= { name: unit.name, values: {} });
      region.values[key] = unit.values;
    }
  }
  assertShape(
    Object.keys(voivodeships).length === 16,
    `${Object.keys(voivodeships).length} voivodeships instead of 16`,
  );
  for (const [unitId, city] of Object.entries(cities)) city.voivodeship = voivodeshipOf(unitId);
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
    voivodeshipVariables: voivodeshipMeta,
    cities,
    voivodeships,
  });
  log(JOB, `wrote ${count} cities to ${file}`);
};

if (import.meta.url === `file://${process.argv[1]}`) await runJob(JOB, main);
