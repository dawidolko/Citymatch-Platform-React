/*
 * GIOŚ air quality job: yearly mean PM2.5, PM10 and NO2 per Polish city.
 *
 * Reads the annual statistics service of the Chief Inspectorate of
 * Environmental Protection (api.gios.gov.pl, keyless) and the station metadata
 * that ties each station code to its town. For every pollutant it keeps the
 * calendar-year mean of each station and averages the stations of one town, the
 * way the EEA city viewer does. Requests are paged at 500 records with a pause
 * of three seconds, and a 429 answer is retried with backoff.
 *
 * Output: data/gios-air.json. Source: GIOŚ, Państwowy Monitoring Środowiska,
 * attribution required.
 */

import { assertShape, fetchJson, log, runJob, sleep, writeSnapshot } from './lib/common.mjs';

const JOB = 'gios';
const BASE = 'https://api.gios.gov.pl/pjp-api/v1/rest';
const PAUSE_MS = 3_000;
const POLLUTANTS = { 'PM2.5': 'pm25', PM10: 'pm10', NO2: 'no2' };
const YEARS_KEPT = 3;

const get = async (path) => {
  const body = await fetchJson(`${BASE}${path}`, { job: JOB, attempts: 7 });
  await sleep(PAUSE_MS);
  return body;
};

export const recordsOf = (body) => {
  const list = Object.entries(body).find(
    ([key, value]) =>
      !['@context', 'meta', 'links', 'totalPages'].includes(key) &&
      value &&
      typeof value === 'object',
  )?.[1];
  if (Array.isArray(list)) return list;
  if (list && typeof list === 'object') {
    const nested = Object.values(list);
    return nested.every(Array.isArray) ? nested.flat() : nested;
  }
  return [];
};

const field = (record, pattern) => {
  const key = Object.keys(record).find((k) => pattern.test(k));
  return key === undefined ? undefined : record[key];
};

const readAll = async (path) => {
  const first = await get(`${path}${path.includes('?') ? '&' : '?'}size=500&page=0`);
  const pages = Number(first.totalPages ?? 1);
  const records = recordsOf(first);
  for (let page = 1; page < pages; page += 1) {
    records.push(
      ...recordsOf(await get(`${path}${path.includes('?') ? '&' : '?'}size=500&page=${page}`)),
    );
  }
  return records;
};

export const toNumber = (value) => {
  if (typeof value === 'number') return value;
  if (typeof value !== 'string') return null;
  const number = Number(value.replace(',', '.').trim());
  return Number.isFinite(number) ? number : null;
};

export const isAnnualMean = (record) => {
  const code = String(field(record, /kod statystyki|statistic code/i) ?? '');
  const name = String(field(record, /nazwa statystyki|statistic name/i) ?? '');
  const averaging = String(field(record, /czas uśredniania|uśrednian/i) ?? '');
  if (/^Sa$/i.test(code)) return true;
  if (/średnia/i.test(name) && !/maks|min|percentyl|liczba|dni|8-godz/i.test(name)) {
    return !averaging || /rok|roczn|1g|24g|1-godz|24-godz/i.test(averaging);
  }
  return false;
};

const main = async () => {
  const stations = await readAll('/metadata/stations');
  assertShape(stations.length > 100, `only ${stations.length} station records`);
  const townOf = {};
  for (const station of stations) {
    const code = field(station, /^kod stacji$/i);
    const town = field(station, /miejscowo/i);
    if (code && town) townOf[code] = String(town).trim();
  }
  log(JOB, `${Object.keys(townOf).length} station codes mapped to towns`);

  const towns = {};
  const statisticsSeen = {};
  for (const [indicator, key] of Object.entries(POLLUTANTS)) {
    const records = await readAll(
      `/statistics/getStatisticsForPollutants?indicator=${encodeURIComponent(indicator)}`,
    );
    assertShape(records.length > 0, `no statistics for ${indicator}`);
    if (!statisticsSeen.sample) log(JOB, `record fields: ${Object.keys(records[0]).join(' | ')}`);
    statisticsSeen.sample = true;
    const perStation = {};
    for (const record of records) {
      const name =
        `${field(record, /kod statystyki/i) ?? ''} ${field(record, /nazwa statystyki/i) ?? ''}`.trim();
      statisticsSeen[name] = (statisticsSeen[name] ?? 0) + 1;
      if (!isAnnualMean(record)) continue;
      const code = field(record, /^kod stacji$|kod stacji/i);
      const year = toNumber(field(record, /^rok$|year/i));
      const value = toNumber(field(record, /^wartość$|warto/i));
      const town = townOf[code] ?? field(record, /miejscowo/i);
      if (!town || !year || value === null) continue;
      ((perStation[town] ??= {})[year] ??= []).push(value);
    }
    for (const [town, years] of Object.entries(perStation)) {
      const latest = Object.keys(years)
        .map(Number)
        .sort((a, b) => b - a)
        .slice(0, YEARS_KEPT);
      (towns[town] ??= {})[key] = latest
        .sort((a, b) => a - b)
        .map((year) => ({
          year,
          value:
            Math.round((years[year].reduce((s, v) => s + v, 0) / years[year].length) * 10) / 10,
          stations: years[year].length,
        }));
    }
    log(
      JOB,
      `${indicator}: ${records.length} records, ${Object.keys(perStation).length} towns with an annual mean`,
    );
  }
  delete statisticsSeen.sample;
  log(JOB, `statistics seen: ${JSON.stringify(statisticsSeen).slice(0, 1500)}`);
  const count = Object.values(towns).filter((t) => t.pm25 || t.pm10).length;
  assertShape(count >= 50, `only ${count} towns with particulate data`);
  const file = writeSnapshot('gios-air', {
    source: 'Główny Inspektorat Ochrony Środowiska, Państwowy Monitoring Środowiska',
    sourceUrl: 'https://powietrze.gios.gov.pl/',
    licence: 'GIOŚ public data, attribution required',
    unit: 'µg/m³, calendar-year mean averaged over the stations of a town',
    fetchedAt: new Date().toISOString(),
    towns,
  });
  log(JOB, `wrote ${Object.keys(towns).length} towns to ${file}`);
};

if (import.meta.url === `file://${process.argv[1]}`) await runJob(JOB, main);
