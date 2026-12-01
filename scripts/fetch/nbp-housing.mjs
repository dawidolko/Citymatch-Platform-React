/*
 * NBP housing price job: flat prices per square metre in 17 Polish cities.
 *
 * Downloads the public BaRN workbook of the National Bank of Poland
 * (ceny_mieszkan.xlsx), reads the primary and the secondary market sheets and
 * keeps, per city, the quarterly mean offer and transaction price in PLN per m²
 * (VAT included) for the last twelve quarters. One download per run.
 *
 * Output: data/nbp-housing.json. Source: NBP, attribution required.
 */

import { assertShape, fetchWithRetry, log, runJob, writeSnapshot } from './lib/common.mjs';
import { readWorkbook } from './lib/xlsx.mjs';

const JOB = 'nbp';
const URL = 'https://static.nbp.pl/dane/rynek-nieruchomosci/ceny_mieszkan.xlsx';
const KEEP_QUARTERS = 12;
const QUARTER = /^(I|II|III|IV) (\d{4})$/;
const ROMAN = { I: 1, II: 2, III: 3, IV: 4 };
const SHEETS = { 'Rynek pierwotny': 'primary', 'Rynek wtórny': 'secondary' };
const BLOCKS = { 'Ceny ofertowe': 'offer', 'Ceny transakcyjne': 'transaction' };

const cleanCity = (name) => String(name).replace(/\*+$/, '').trim();

export const toQuarter = (label) => {
  const match = QUARTER.exec(String(label ?? '').trim());
  return match ? `${match[2]}-Q${ROMAN[match[1]]}` : null;
};

export const parseSheet = (rows) => {
  const headerRow = rows.findIndex((row) => row.filter((cell) => cell === 'Kwartał').length >= 2);
  assertShape(headerRow > 0, 'no header row with "Kwartał"');
  const header = rows[headerRow];
  const labels = rows.slice(0, headerRow).reverse();
  const result = {};
  header.forEach((cell, column) => {
    if (cell !== 'Kwartał') return;
    let kind = null;
    for (const row of labels) {
      for (let c = column; c < column + 3 && !kind; c += 1) kind = BLOCKS[row[c]] ?? null;
      if (kind) break;
    }
    if (!kind) return;
    for (let c = column + 1; c < header.length && header[c] && header[c] !== 'Kwartał'; c += 1) {
      const city = cleanCity(header[c]);
      if (/miast|cities/i.test(city)) continue;
      const series = [];
      for (const row of rows.slice(headerRow + 1)) {
        const quarter = toQuarter(row[column]);
        if (quarter && typeof row[c] === 'number')
          series.push({ quarter, value: Math.round(row[c]) });
      }
      result[city] = { ...(result[city] ?? {}), [kind]: series.slice(-KEEP_QUARTERS) };
    }
  });
  return result;
};

const main = async () => {
  const response = await fetchWithRetry(URL, { job: JOB });
  const lastModified = response.headers.get('last-modified');
  const workbook = readWorkbook(await response.arrayBuffer());
  const cities = {};
  for (const sheet of workbook) {
    const market = SHEETS[sheet.name];
    if (!market) continue;
    for (const [city, series] of Object.entries(parseSheet(sheet.rows))) {
      (cities[city] ??= {})[market] = series;
    }
  }
  const names = Object.keys(cities);
  assertShape(names.length >= 15, `only ${names.length} cities in the workbook`);
  assertShape(
    names.every((name) => cities[name].secondary?.transaction?.length),
    'a city lost its secondary market transaction prices',
  );
  const latest = cities.Warszawa?.secondary?.transaction?.at(-1)?.quarter ?? null;
  const file = writeSnapshot('nbp-housing', {
    source: 'Narodowy Bank Polski, Baza cen nieruchomości mieszkaniowych (BaRN)',
    sourceUrl: 'https://nbp.pl/statystyka-i-sprawozdawczosc/rynek-nieruchomosci/',
    fileUrl: URL,
    licence: 'NBP public data, attribution required',
    unit: 'PLN per m², VAT included, quarterly mean',
    fetchedAt: new Date().toISOString(),
    publishedAt: lastModified ? new Date(lastModified).toISOString() : null,
    latestQuarter: latest,
    cities,
  });
  log(JOB, `wrote ${names.length} cities up to ${latest} to ${file}`);
};

if (import.meta.url === `file://${process.argv[1]}`) await runJob(JOB, main);
