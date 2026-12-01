/*
 * Unit tests of the pure helpers in the data jobs: the GUS county-city
 * filter, the GIOŚ record unwrapping and the name normalisation that joins
 * the sources. No network is used.
 */

import { describe, expect, it } from 'vitest';
import { normalise, slugify } from '../../scripts/fetch/lib/names.mjs';
import { cityName, isCityCounty } from '../../scripts/fetch/gus-bdl.mjs';
import { recordsOf } from '../../scripts/fetch/gios-air.mjs';

describe('GUS names', () => {
  it('keeps only cities with county rights and strips the prefix', () => {
    expect(isCityCounty('Powiat m. Wrocław')).toBe(true);
    expect(isCityCounty('Powiat m.st. Warszawa')).toBe(true);
    expect(isCityCounty('Powiat wrocławski')).toBe(false);
    expect(cityName('Powiat m.st. Warszawa')).toBe('Warszawa');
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
});
