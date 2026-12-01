/*
 * The one table of old Polish paths and the English paths that replaced them.
 * The build turns each entry into a small static redirect page (see
 * postbuild.mjs); the tests read the same table to check every old address.
 * Old city pages (/miasto/<slug>/) are redirected for every city by the build.
 */

export const STATIC_REDIRECTS = {
  '/miasta/': '/cities/',
  '/porownaj/': '/compare/',
  '/metry/': '/square-metres/',
  '/dane/': '/data/',
  '/wsparcie/': '/support/',
  '/dostepnosc/': '/accessibility/',
};

export const OLD_CITY_PREFIX = '/miasto/';
export const NEW_CITY_PREFIX = '/city/';
