/*
 * Site-wide constants and the map of every page in both languages.
 *
 * PATRONITE_URL stays empty until the Patronite profile exists; while it is
 * empty the Patronite link is not rendered anywhere. Paths end with a slash
 * because GitHub Pages serves each prerendered page as a folder index.
 */

export const SITE_URL = 'https://citymatch.dawidolko.pl';
export const REPO_URL = 'https://github.com/dawidolko/Citymatch-Platform-React';
export const GITHUB_SPONSORS_URL = 'https://github.com/sponsors/dawidolko';
export const BUYCOFFEE_URL = 'https://buycoffee.to/dawidolko';
export const PATRONITE_URL = '';
export const AUTHOR_URL = 'https://dawidolko.pl';

export type Lang = 'pl' | 'en';

export type PageKey = 'home' | 'cities' | 'compare' | 'sqm' | 'data' | 'support' | 'accessibility';

export const PAGES: Record<PageKey, Record<Lang, string>> = {
  home: { pl: '/', en: '/en/' },
  cities: { pl: '/cities/', en: '/en/cities/' },
  compare: { pl: '/compare/', en: '/en/compare/' },
  sqm: { pl: '/square-metres/', en: '/en/square-metres/' },
  data: { pl: '/data/', en: '/en/data/' },
  support: { pl: '/support/', en: '/en/support/' },
  accessibility: { pl: '/accessibility/', en: '/en/accessibility/' },
};

export const cityPath = (lang: Lang, slug: string) =>
  lang === 'pl' ? `/city/${slug}/` : `/en/city/${slug}/`;

export const langFromPath = (pathname: string): Lang =>
  pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'pl';

export const NAV: PageKey[] = ['home', 'cities', 'compare', 'sqm', 'data'];
