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
export const PATRONITE_URL = '';
export const AUTHOR_URL = 'https://dawidolko.pl';

export type Lang = 'pl' | 'en';

export type PageKey = 'home' | 'cities' | 'compare' | 'sqm' | 'data' | 'support' | 'accessibility';

export const PAGES: Record<PageKey, Record<Lang, string>> = {
  home: { pl: '/', en: '/en/' },
  cities: { pl: '/miasta/', en: '/en/cities/' },
  compare: { pl: '/porownaj/', en: '/en/compare/' },
  sqm: { pl: '/metry/', en: '/en/square-metres/' },
  data: { pl: '/dane/', en: '/en/data/' },
  support: { pl: '/wsparcie/', en: '/en/support/' },
  accessibility: { pl: '/dostepnosc/', en: '/en/accessibility/' },
};

export const cityPath = (lang: Lang, slug: string) =>
  lang === 'pl' ? `/miasto/${slug}/` : `/en/city/${slug}/`;

export const langFromPath = (pathname: string): Lang =>
  pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'pl';

export const NAV: PageKey[] = ['home', 'cities', 'compare', 'sqm', 'data'];
