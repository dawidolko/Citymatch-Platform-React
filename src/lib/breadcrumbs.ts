/*
 * The breadcrumb trail of a page: the ranking (home page), then the page; a city
 * card sits under the list of all cities. The visible breadcrumb and the
 * BreadcrumbList JSON-LD both read this trail, so the two always match.
 */

import { translator } from './i18n';
import { cityPath, PAGES, type Lang, type PageKey } from './site';

export type Crumb = { name: string; path: string };

const LABELS: Record<Exclude<PageKey, 'home'>, string> = {
  cities: 'nav.cities',
  compare: 'nav.compare',
  sqm: 'nav.sqm',
  data: 'nav.data',
  support: 'nav.support',
  accessibility: 'nav.accessibility',
};

export const pageTrail = (lang: Lang, page: Exclude<PageKey, 'home'>): Crumb[] => {
  const t = translator(lang);
  return [
    { name: t('nav.home'), path: PAGES.home[lang] },
    { name: t(LABELS[page]), path: PAGES[page][lang] },
  ];
};

export const cityTrail = (lang: Lang, city: { name: string; slug: string }): Crumb[] => [
  ...pageTrail(lang, 'cities'),
  { name: city.name, path: cityPath(lang, city.slug) },
];
