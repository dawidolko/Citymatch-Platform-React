/*
 * Unit tests of the pure helpers in the data jobs: the GUS county-city
 * filter and its no-data attributes, the GIOŚ record unwrapping and yearly
 * means, the series helpers of the city builder and the name normalisation
 * that joins the sources. No network is used.
 */

import { describe, expect, it } from 'vitest';
import { normalise, slugify } from '../../scripts/fetch/lib/names.mjs';
import {
  bdlValue,
  cityName,
  isCityCounty,
  toSeries,
  voivodeshipOf,
} from '../../scripts/fetch/gus-bdl.mjs';
import {
  recordsOf,
  stationYearMeans,
  townSeries,
  uniqueRecords,
} from '../../scripts/fetch/gios-air.mjs';
import { history, latest } from '../../scripts/lib/series.mjs';

describe('GUS names', () => {
  it('keeps only cities with county rights and strips the prefix', () => {
    expect(isCityCounty('Powiat m. Wrocław')).toBe(true);
    expect(isCityCounty('Powiat m.st. Warszawa')).toBe(true);
    expect(isCityCounty('Powiat wrocławski')).toBe(false);
    expect(cityName('Powiat m.st. Warszawa')).toBe('Warszawa');
    expect(cityName('Powiat m. Wałbrzych od 2013')).toBe('Wałbrzych');
  });

  it('maps a city county to its voivodeship unit', () => {
    expect(voivodeshipOf('011212161000')).toBe('011200000000');
  });
});

describe('GUS no-data attributes', () => {
  it('turns a zero flagged as no data into null', () => {
    expect(bdlValue({ val: 0, attrId: 91 })).toBeNull();
    expect(bdlValue({ val: 0, attrId: 0 })).toBeNull();
    expect(bdlValue({ val: 0, attrId: 4 })).toBeNull();
    expect(bdlValue({ val: 0, attrId: 50 })).toBeNull();
  });

  it('keeps real values, including a real zero', () => {
    expect(bdlValue({ val: 12960.64, attrId: 1 })).toBe(12960.64);
    expect(bdlValue({ val: 0, attrId: 94 })).toBe(0);
  });

  it('keeps the year of a missing value as null, never as 0', () => {
    const series = toSeries([
      { year: '2024', val: 12960.64, attrId: 1 },
      { year: '2023', val: 0, attrId: 91 },
    ]);
    expect(series).toEqual([
      { year: 2023, value: null },
      { year: 2024, value: 12960.64 },
    ]);
  });
});

describe('series helpers', () => {
  const series = [
    { year: 2023, value: 5000 },
    { year: 2024, value: 5200 },
    { year: 2025, value: null },
  ];

  it('takes the newest real value, not a missing one', () => {
    expect(latest(series)).toEqual([5200, 2024]);
    expect(latest([{ year: 2025, value: null }])).toBeNull();
  });

  it('leaves missing years out of a history', () => {
    expect(history([{ year: 2023, value: null }, ...series])).toEqual([
      [5000, 2023],
      [5200, 2024],
    ]);
  });
});

describe('name matching', () => {
  it('folds Polish letters and punctuation', () => {
    expect(normalise('Łódź')).toBe('lodz');
    expect(slugify('Zielona Góra')).toBe('zielona-gora');
  });
});

describe('GIOŚ records', () => {
  it('finds the list in a paged answer', () => {
    expect(recordsOf({ meta: {}, items: [{ a: 1 }, { a: 2 }] })).toHaveLength(2);
    expect(recordsOf({ meta: {} })).toEqual([]);
  });

  const record = (station, year, mean, completeness) => ({
    'Kod stacji': station,
    Rok: year,
    'Średnia [µg/m3]': mean,
    'Kompletność [%]': completeness,
  });

  it('keeps the most complete series of a station and drops thin ones', () => {
    const means = stationYearMeans([
      record('A', 2024, 20, 80),
      record('A', 2024, 22, 98),
      record('B', 2024, 40, 60),
    ]);
    expect(means).toEqual([{ station: 'A', year: 2024, mean: 22, completeness: 98 }]);
  });

  it('averages the stations of a town and keeps the newest years', () => {
    const means = [
      { station: 'A', year: 2022, mean: 30 },
      { station: 'A', year: 2023, mean: 20 },
      { station: 'B', year: 2023, mean: 25 },
      { station: 'A', year: 2024, mean: 18 },
      { station: 'C', year: 2024, mean: 50 },
    ];
    const towns = townSeries(means, { A: 'Kraków', B: 'Kraków', C: 'Gdańsk' }, 2);
    expect(towns['Kraków']).toEqual([
      { year: 2023, value: 22.5, stations: 2 },
      { year: 2024, value: 18, stations: 1 },
    ]);
    expect(towns['Gdańsk']).toEqual([{ year: 2024, value: 50, stations: 1 }]);
  });

  it('drops towns whose newest reading is too old', () => {
    const means = [
      { station: 'A', year: 2008, mean: 60 },
      { station: 'B', year: 2024, mean: 20 },
    ];
    const towns = townSeries(means, { A: 'Old', B: 'New' });
    expect(towns.Old).toBeUndefined();
    expect(towns.New).toEqual([{ year: 2024, value: 20, stations: 1 }]);
  });

  it('removes records repeated across pages', () => {
    expect(uniqueRecords([{ id: 1 }, { id: 2 }, { id: 1 }])).toEqual([{ id: 1 }, { id: 2 }]);
  });
});
