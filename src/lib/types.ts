/*
 * Shared data types: the shape of data/cities.json as the site reads it.
 *
 * A value is a tuple of the number and the period it belongs to (a year for
 * GUS, Eurostat and GIOŚ, a quarter such as "2026-Q3" for NBP), so the period
 * always travels with the number to the screen.
 */

export type CriterionKey =
  'pay' | 'housing' | 'air' | 'age' | 'climate' | 'size' | 'jobs' | 'commute' | 'cost';

export type Scope = 'pl' | 'eu';

export type Value = [number, number];
export type QuarterValue = [number, string];

export type CityValues = Record<CriterionKey, Value | null>;

export type NbpPrices = {
  secondaryTransaction: QuarterValue | null;
  secondaryOffer: QuarterValue | null;
  primaryTransaction: QuarterValue | null;
  primaryOffer: QuarterValue | null;
  history: QuarterValue[];
};

export type PlDetails = {
  density: Value | null;
  dwellings: Value | null;
  wageHistory: Value[];
  priceHistory: Value[];
  pm25: Value | null;
  no2: Value | null;
  airStations: number | null;
  voivodeship: string | null;
  petrol: Value | null;
  busTicket: Value | null;
  medianAge: Value | null;
  warmest: Value | null;
  coldest: Value | null;
  nbp: NbpPrices | null;
};

export type EuDetails = {
  warmest: Value | null;
  coldest: Value | null;
  no2: Value | null;
};

export type CostDetails = {
  voivodeship?: string | null;
  petrol?: Value | null;
  busTicket?: Value | null;
};

export type PlCity = {
  slug: string;
  name: string;
  uaCode: string | null;
  values: CityValues;
  details: PlDetails;
};

export type EuCity = {
  slug: string;
  code: string;
  name: string;
  country: string;
  plSlug: string | null;
  values: CityValues;
  details: EuDetails;
};

export type CompactCity = {
  slug: string;
  name: string;
  country: string;
  plSlug: string | null;
  values: CityValues;
  costs?: CostDetails;
};

export type SourceMeta = {
  gus: {
    fetchedAt: string;
    variables: Record<string, { id: number; years: number[] }>;
    voivodeshipVariables: Record<string, { id: number; years: number[] }> | null;
  } | null;
  eurostat: { fetchedAt: string; tables: Record<string, { updated: string | null }> } | null;
  nbp: { fetchedAt: string; publishedAt: string | null; latestQuarter: string | null } | null;
  gios: { fetchedAt: string; latestYear: Record<string, number> | null } | null;
};

export type CitiesFile = {
  generatedAt: string;
  sources: SourceMeta;
  pl: PlCity[];
  eu: EuCity[];
};
