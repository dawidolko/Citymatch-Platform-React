/*
 * GIOŚ air quality job: yearly mean PM10, PM2.5 and NO2 per Polish town.
 *
 * Reads two services of the Chief Inspectorate of Environmental Protection's
 * keyless API (api.gios.gov.pl/pjp-api/v1/rest): the annual statistics
 * (statistics/getStatisticsForPollutants, one record per station, year and
 * averaging time, from 2000) and the station metadata that ties a station
 * code to its town. GIOŚ allows two requests a minute on both services, so
 * the job waits 35 seconds between requests (about thirty in all) and keeps
 * every page it read in data/.cache/gios/ (not committed) for a week, so a
 * rerun after a failure asks only for what it has not got yet. Statistics
 * are paged with sort=id: the default order (by voivodeship) is not unique,
 * so pages repeated some records and skipped others.
 *
 * Method: for each station and year it takes the annual mean ("Średnia") of
 * the series with the best data completeness (automatic hourly or manual
 * daily) and drops series under 75 % completeness, the EEA's coverage rule
 * for annual statistics. The town value is the mean of its stations' annual
 * means. The three newest years are kept, and only years at most four years
 * older than the newest published one, so a town whose stations closed long
 * ago gets no value instead of an old one.
 *
 * Output: data/gios-air.json. Source: GIOŚ, Państwowy Monitoring Środowiska,
 * attribution required.
 */

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  assertShape,
  DATA_DIR,
  fetchJson,
  log,
  runJob,
  sleep,
  writeSnapshot,
} from './lib/common.mjs';

const JOB = 'gios';
const BASE = 'https://api.gios.gov.pl/pjp-api/v1/rest';
const PAUSE_MS = 35_000;
const PAGE_SIZE = 500;
const CACHE_DIR = join(DATA_DIR, '.cache', 'gios');
const CACHE_TTL_MS = 7 * 24 * 3600 * 1000;
const MIN_COMPLETENESS = 75;
const YEARS_KEPT = 3;
const MAX_AGE_YEARS = 4;

export const POLLUTANTS = { PM10: 'pm10', 'PM2,5': 'pm25', NO2: 'no2' };

let lastRequest = 0;

const cached = (url) => {
  const file = join(CACHE_DIR, `${createHash('sha1').update(url).digest('hex')}.json`);
  const fresh = existsSync(file) && Date.now() - statSync(file).mtimeMs < CACHE_TTL_MS;
  return { file, body: fresh ? JSON.parse(readFileSync(file, 'utf8')) : null };
};

const get = async (path, params) => {
  const query = new URLSearchParams({ ...params, size: String(PAGE_SIZE) });
  const url = `${BASE}${path}?${query}`;
  const hit = cached(url);
  if (hit.body) return hit.body;
  const wait = lastRequest + PAUSE_MS - Date.now();
  if (wait > 0) await sleep(wait);
  log(JOB, `GET ${path} ${query}`);
  const body = await fetchJson(url, { job: JOB, attempts: 6 });
  lastRequest = Date.now();
  mkdirSync(CACHE_DIR, { recursive: true });
  writeFileSync(hit.file, JSON.stringify(body));
  return body;
};

export const recordsOf = (body) => {
  const list = Object.entries(body).find(
    ([key, value]) =>
      !['@context', 'meta', 'links', 'totalPages'].includes(key) && Array.isArray(value),
  )?.[1];
  return Array.isArray(list) ? list : [];
};

export const uniqueRecords = (records) => {
  const seen = new Set();
  return records.filter((record) => {
    if (record.id === undefined) return true;
    if (seen.has(record.id)) return false;
    seen.add(record.id);
    return true;
  });
};

const readAll = async (path, params = {}) => {
  const first = await get(path, { ...params, page: '0' });
  const pages = Number(first.totalPages ?? 1);
  const records = recordsOf(first);
  for (let page = 1; page < pages; page += 1) {
    records.push(...recordsOf(await get(path, { ...params, page: String(page) })));
  }
  return uniqueRecords(records);
};

export const toNumber = (value) => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value !== 'string' || value.trim() === '') return null;
  const number = Number(value.replace(',', '.').trim());
  return Number.isFinite(number) ? number : null;
};

export const stationYearMeans = (records) => {
  const best = {};
  for (const record of records) {
    const station = record['Kod stacji'];
    const year = toNumber(record['Rok']);
    const mean = toNumber(record['Średnia [µg/m3]']);
    const completeness = toNumber(record['Kompletność [%]']) ?? 0;
    if (!station || !year || mean === null || mean < 0) continue;
    if (completeness < MIN_COMPLETENESS) continue;
    const key = `${station}|${year}`;
    if (!best[key] || completeness > best[key].completeness) {
      best[key] = { station, year, mean, completeness };
    }
  }
  return Object.values(best);
};

export const townSeries = (means, townOf, yearsKept = YEARS_KEPT, maxAge = MAX_AGE_YEARS) => {
  const newest = Math.max(0, ...means.map((m) => m.year));
  const perTown = {};
  for (const { station, year, mean } of means) {
    const town = townOf[station];
    if (!town || year < newest - maxAge) continue;
    ((perTown[town] ??= {})[year] ??= []).push(mean);
  }
  const result = {};
  for (const [town, years] of Object.entries(perTown)) {
    result[town] = Object.keys(years)
      .map(Number)
      .sort((a, b) => a - b)
      .slice(-yearsKept)
      .map((year) => ({
        year,
        value:
          Math.round((years[year].reduce((sum, v) => sum + v, 0) / years[year].length) * 10) / 10,
        stations: years[year].length,
      }));
  }
  return result;
};

const main = async () => {
  log(JOB, `GIOŚ allows 2 requests a minute here: one request every ${PAUSE_MS / 1000} s`);
  const stations = await readAll('/metadata/stations');
  assertShape(stations.length > 100, `only ${stations.length} station records`);
  assertShape(
    'Kod stacji' in stations[0] && 'Miejscowość' in stations[0],
    'station fields changed',
  );
  const townOf = {};
  for (const station of stations) {
    const code = station['Kod stacji'];
    const town = station['Miejscowość'];
    if (code && town) townOf[code] = String(town).trim();
  }
  log(JOB, `${Object.keys(townOf).length} station codes mapped to towns`);

  const towns = {};
  const latestYear = {};
  for (const [indicator, key] of Object.entries(POLLUTANTS)) {
    const records = await readAll('/statistics/getStatisticsForPollutants', {
      indicator,
      sort: 'id',
    });
    assertShape(records.length > 0, `no statistics for ${indicator}`);
    assertShape(
      'Średnia [µg/m3]' in records[0] && 'Kompletność [%]' in records[0],
      `statistics fields changed: ${Object.keys(records[0]).join(' | ')}`,
    );
    const series = townSeries(stationYearMeans(records), townOf);
    for (const [town, values] of Object.entries(series)) (towns[town] ??= {})[key] = values;
    latestYear[key] = Math.max(...Object.values(series).map((s) => s.at(-1)?.year ?? 0));
    log(
      JOB,
      `${indicator}: ${records.length} records, ${Object.keys(series).length} towns, newest year ${latestYear[key]}`,
    );
  }
  const count = Object.values(towns).filter((t) => t.pm25 || t.pm10).length;
  assertShape(count >= 50, `only ${count} towns with particulate data`);
  const file = writeSnapshot('gios-air', {
    source: 'Główny Inspektorat Ochrony Środowiska, Państwowy Monitoring Środowiska',
    sourceUrl: 'https://powietrze.gios.gov.pl/',
    api: `${BASE}/statistics/getStatisticsForPollutants`,
    licence: 'GIOŚ public data, attribution required',
    unit: 'µg/m³',
    method:
      'Annual mean per station (series with the best completeness, at least 75 %), averaged over the stations of a town',
    fetchedAt: new Date().toISOString(),
    latestYear,
    towns,
  });
  log(JOB, `wrote ${Object.keys(towns).length} towns to ${file}`);
};

if (import.meta.url === `file://${process.argv[1]}`) await runJob(JOB, main);
