/*
 * The criteria a reader can weigh, and what each one means in each scope.
 *
 * Poland and Europe use different sources, so a criterion such as pay is the
 * GUS average gross wage in Poland and the Eurostat median disposable household
 * income in Europe. The two are never mixed in one ranking: a scope ranks only
 * its own cities on its own measures, and every label names its measure.
 * Living costs exist only above city level (the voivodeship in Poland, the
 * country in Europe), so that criterion starts at weight 0 and its labels say
 * whose value it is.
 */

import type { CriterionKey, Scope } from './types';

export type Direction = 'higher' | 'lower' | 'preference';

export type Criterion = {
  key: CriterionKey;
  direction: Direction;
  source: Record<Scope, 'gus' | 'eurostat' | 'gios' | null>;
  decimals: Record<Scope, number>;
};

export const CRITERIA: Criterion[] = [
  {
    key: 'pay',
    direction: 'higher',
    source: { pl: 'gus', eu: 'eurostat' },
    decimals: { pl: 0, eu: 0 },
  },
  {
    key: 'housing',
    direction: 'lower',
    source: { pl: 'gus', eu: 'eurostat' },
    decimals: { pl: 0, eu: 0 },
  },
  {
    key: 'air',
    direction: 'lower',
    source: { pl: 'gios', eu: 'eurostat' },
    decimals: { pl: 1, eu: 1 },
  },
  {
    key: 'age',
    direction: 'lower',
    source: { pl: 'gus', eu: 'eurostat' },
    decimals: { pl: 1, eu: 1 },
  },
  {
    key: 'climate',
    direction: 'higher',
    source: { pl: 'eurostat', eu: 'eurostat' },
    decimals: { pl: 1, eu: 1 },
  },
  {
    key: 'size',
    direction: 'preference',
    source: { pl: 'gus', eu: 'eurostat' },
    decimals: { pl: 0, eu: 0 },
  },
  {
    key: 'jobs',
    direction: 'lower',
    source: { pl: 'gus', eu: 'eurostat' },
    decimals: { pl: 1, eu: 1 },
  },
  {
    key: 'commute',
    direction: 'lower',
    source: { pl: null, eu: 'eurostat' },
    decimals: { pl: 0, eu: 0 },
  },
  {
    key: 'cost',
    direction: 'lower',
    source: { pl: 'gus', eu: 'eurostat' },
    decimals: { pl: 0, eu: 1 },
  },
];

export const CRITERION_KEYS = CRITERIA.map((c) => c.key);

export const criteriaFor = (scope: Scope) => CRITERIA.filter((c) => c.source[scope] !== null);

export const MAX_WEIGHT = 5;

export type Weights = Record<CriterionKey, number>;

export type SizePreference = 'big' | 'small';

export const DEFAULT_WEIGHTS: Weights = {
  pay: 3,
  housing: 3,
  air: 2,
  age: 1,
  climate: 1,
  size: 1,
  jobs: 2,
  commute: 1,
  cost: 0,
};
