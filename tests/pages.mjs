/*
 * The pages the browser tests visit: every main page in both languages and
 * two city pages, plus the base address of the served build.
 */

export const BASE = process.env.TEST_BASE_URL ?? 'http://localhost:3000';

export const PAGES = [
  '/',
  '/cities/',
  '/compare/',
  '/square-metres/',
  '/data/',
  '/support/',
  '/accessibility/',
  '/city/wroclaw-pl/',
  '/en/',
  '/en/cities/',
  '/en/compare/',
  '/en/square-metres/',
  '/en/data/',
  '/en/support/',
  '/en/accessibility/',
  '/en/city/leipzig-de/',
];
