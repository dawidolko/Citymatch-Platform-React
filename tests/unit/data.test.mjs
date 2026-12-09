/*
 * Checks of the committed data: a value a source marks as "no data" must
 * never reach the site as a zero. In the GUS snapshot every missing year is
 * null, and in data/cities.json no value, history entry or cost is 0 except
 * where zero is a real reading (temperatures). Runs on the files in data/,
 * without the network.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (name) => JSON.parse(readFileSync(join(process.cwd(), 'data', name), 'utf8'));

const ZERO_IS_REAL = new Set(['warmest', 'coldest']);

const zerosIn = (city) => {
  const found = [];
  const check = (path, tuple) => {
    if (Array.isArray(tuple) && tuple[0] === 0) found.push(`${city.name} ${path} ${tuple[1]}`);
  };
  for (const [key, value] of Object.entries(city.values)) check(`values.${key}`, value);
  for (const [key, value] of Object.entries(city.details ?? {})) {
    if (ZERO_IS_REAL.has(key) || value === null) continue;
    if (key === 'wageHistory' || key === 'priceHistory') {
      value.forEach((entry) => check(`details.${key}`, entry));
    } else if (key === 'nbp') {
      for (const [nbpKey, nbpValue] of Object.entries(value)) {
        if (nbpKey === 'history') nbpValue.forEach((entry) => check('details.nbp.history', entry));
        else check(`details.nbp.${nbpKey}`, nbpValue);
      }
    } else {
      check(`details.${key}`, value);
    }
  }
  return found;
};

describe('GUS snapshot', () => {
  const gus = read('gus-bdl.json');
  const groups = [...Object.values(gus.cities), ...Object.values(gus.voivodeships ?? {})];

  it('stores no zero in a series where zero cannot be a reading', () => {
    const zeros = groups.flatMap((unit) =>
      Object.entries(unit.values).flatMap(([key, series]) =>
        series.filter((v) => v.value === 0).map((v) => `${unit.name} ${key} ${v.year}`),
      ),
    );
    expect(zeros).toEqual([]);
  });

  it('keeps every entry as a number or null', () => {
    for (const unit of groups) {
      for (const series of Object.values(unit.values)) {
        for (const entry of series) {
          expect(entry.value === null || Number.isFinite(entry.value)).toBe(true);
        }
      }
    }
  });
});

describe('cities.json', () => {
  const cities = read('cities.json');

  it('has no zero among the Polish values, histories and costs', () => {
    expect(cities.pl.flatMap(zerosIn)).toEqual([]);
  });

  it('has no zero among the European values and costs', () => {
    expect(cities.eu.flatMap(zerosIn)).toEqual([]);
  });
});
