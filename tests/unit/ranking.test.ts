/*
 * Unit tests of the ranking: percentiles with ties, the weighted score,
 * coverage and the URL round trip of the weights.
 */

import { describe, expect, it } from 'vitest';
import { DEFAULT_WEIGHTS } from '../../src/lib/criteria';
import { parseWeights, percentiles, rankCities, weightsToParams } from '../../src/lib/ranking';
import type { CityValues } from '../../src/lib/types';

const city = (slug: string, values: Partial<CityValues>) => ({
  slug,
  name: slug,
  values: values as CityValues,
});

describe('percentiles', () => {
  it('puts the best value at 1 and the worst at 0', () => {
    expect(percentiles([10, 20, 30], true)).toEqual([0, 0.5, 1]);
    expect(percentiles([10, 20, 30], false)).toEqual([1, 0.5, 0]);
  });

  it('shares a place between ties and skips missing values', () => {
    expect(percentiles([5, 5, null, 9], true)).toEqual([0.25, 0.25, null, 1]);
  });
});

describe('rankCities', () => {
  const cities = [
    city('a', { pay: [9000, 2025], housing: [8000, 2025] }),
    city('b', { pay: [7000, 2025], housing: [5000, 2025] }),
    city('c', { pay: [5000, 2025], housing: [9000, 2025] }),
  ];

  it('ranks by pay when only pay has weight', () => {
    const weights = { ...DEFAULT_WEIGHTS, housing: 0 };
    const zero = Object.fromEntries(Object.keys(weights).map((k) => [k, 0])) as typeof weights;
    const ranked = rankCities(cities, 'eu', { ...zero, pay: 5 }, 'big');
    expect(ranked.map((r) => r.city.slug)).toEqual(['a', 'b', 'c']);
    expect(ranked[0]?.score).toBe(100);
  });

  it('prefers the cheaper flat when housing has weight', () => {
    const zero = Object.fromEntries(
      Object.keys(DEFAULT_WEIGHTS).map((k) => [k, 0]),
    ) as typeof DEFAULT_WEIGHTS;
    const ranked = rankCities(cities, 'eu', { ...zero, housing: 5 }, 'big');
    expect(ranked[0]?.city.slug).toBe('b');
  });
});

describe('weights in the URL', () => {
  it('round trips', () => {
    const weights = { ...DEFAULT_WEIGHTS, pay: 5, air: 0 };
    const params = weightsToParams(weights, 'eu', 'small');
    expect(params.get('scope')).toBe('eu');
    expect(parseWeights(params, DEFAULT_WEIGHTS)).toEqual(weights);
  });
});
