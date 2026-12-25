/*
 * Number, date and country formatting for both languages.
 *
 * Uses Intl so a Polish page writes 8 450 zł and an English page PLN 8,450,
 * and country names come from Intl.DisplayNames rather than a hand-kept list.
 * A date is the day in Warsaw, so the built page and the reader's browser agree on it.
 */

import type { Lang } from './site';

const locale = (lang: Lang) => (lang === 'pl' ? 'pl-PL' : 'en-GB');

export const formatNumber = (lang: Lang, value: number, decimals = 0) =>
  new Intl.NumberFormat(locale(lang), {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);

export const formatDate = (lang: Lang, iso: string | null | undefined) =>
  iso
    ? new Intl.DateTimeFormat(locale(lang), {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Europe/Warsaw',
      }).format(new Date(iso))
    : '';

export const formatQuarter = (lang: Lang, quarter: string) => {
  const [year, q] = quarter.split('-Q');
  return lang === 'pl' ? `${['I', 'II', 'III', 'IV'][Number(q) - 1]} kw. ${year}` : `Q${q} ${year}`;
};

export const countryName = (lang: Lang, code: string) => {
  try {
    return new Intl.DisplayNames([locale(lang)], { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
};
