/*
 * The ranking: how well each city fits a reader's weights.
 *
 * Each criterion is turned into a percentile among the cities of the scope
 * that have a value for it (1 is the best city, 0 the worst, ties share a
 * place), so a criterion measured in złoty and one measured in µg/m³ end up on
 * the same 0 to 1 scale without letting one outlier squash everyone else. The
 * score is the weighted mean of the percentiles the city has. Coverage is the
 * share of the reader's total weight that the city has data for; a city under
 * half coverage is listed after the others, because its score rests on too
 * little. Everything here is pure, so the tests run without a browser.
 */

import { CRITERIA, type SizePreference, type Weights } from './criteria';
import type { CityValues, CriterionKey, Scope } from './types';

export type Rankable = { slug: string; name: string; values: CityValues };

export type RankedCity<T extends Rankable> = {
  city: T;
  score: number;
  coverage: number;
  parts: Partial<Record<CriterionKey, number>>;
  enoughData: boolean;
};

export const percentiles = (values: (number | null)[], higherIsBetter: boolean) => {
  const present = values.filter((v): v is number => v !== null);
  const sorted = [...present].sort((a, b) => a - b);
  const n = sorted.length;
  return values.map((value) => {
    if (value === null) return null;
    if (n === 1) return 1;
    const below = sorted.findIndex((v) => v >= value);
    const above = n - 1 - sorted.findLastIndex((v) => v <= value);
    const ties = n - below - above;
    const ascending = (below + (ties - 1) / 2) / (n - 1);
    return higherIsBetter ? ascending : 1 - ascending;
  });
};

export const rankCities = <T extends Rankable>(
  cities: T[],
  scope: Scope,
  weights: Weights,
  sizePreference: SizePreference,
): RankedCity<T>[] => {
  const active = CRITERIA.filter((c) => c.source[scope] !== null && weights[c.key] > 0);
  const totalWeight = active.reduce((sum, c) => sum + weights[c.key], 0);
  const columns = new Map<CriterionKey, (number | null)[]>();
  for (const criterion of active) {
    const higher =
      criterion.direction === 'preference'
        ? sizePreference === 'big'
        : criterion.direction === 'higher';
    columns.set(
      criterion.key,
      percentiles(
        cities.map((city) => city.values[criterion.key]?.[0] ?? null),
        higher,
      ),
    );
  }
  const ranked = cities.map((city, index) => {
    const parts: Partial<Record<CriterionKey, number>> = {};
    let weighted = 0;
    let covered = 0;
    for (const criterion of active) {
      const p = columns.get(criterion.key)?.[index];
      if (p === null || p === undefined) continue;
      parts[criterion.key] = p;
      weighted += p * weights[criterion.key];
      covered += weights[criterion.key];
    }
    const coverage = totalWeight === 0 ? 0 : covered / totalWeight;
    return {
      city,
      score: covered === 0 ? 0 : Math.round((weighted / covered) * 1000) / 10,
      coverage,
      parts,
      enoughData: totalWeight > 0 && coverage >= 0.5,
    };
  });
  return ranked.sort(
    (a, b) =>
      Number(b.enoughData) - Number(a.enoughData) ||
      b.score - a.score ||
      b.coverage - a.coverage ||
      a.city.name.localeCompare(b.city.name),
  );
};

export const parseWeights = (params: URLSearchParams, defaults: Weights): Weights => {
  const result = { ...defaults };
  for (const key of Object.keys(defaults) as CriterionKey[]) {
    const raw = params.get(key);
    if (raw === null) continue;
    const value = Number.parseInt(raw, 10);
    if (Number.isInteger(value) && value >= 0 && value <= 5) result[key] = value;
  }
  return result;
};

export const weightsToParams = (
  weights: Weights,
  scope: Scope,
  sizePreference: SizePreference,
): URLSearchParams => {
  const params = new URLSearchParams();
  if (scope === 'eu') params.set('scope', 'eu');
  for (const [key, value] of Object.entries(weights)) params.set(key, String(value));
  params.set('prefer', sizePreference);
  return params;
};
