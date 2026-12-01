/*
 * Route table. Polish pages sit at the root, English pages under /en/, and both
 * languages share one module per page; the module reads the language from the
 * path. The catch-all route renders the 404 page.
 */

import { route, type RouteConfig } from '@react-router/dev/routes';

export default [
  route('/', 'routes/home.tsx', { id: 'pl-home' }),
  route('/cities', 'routes/cities.tsx', { id: 'pl-cities' }),
  route('/city/:slug', 'routes/city.tsx', { id: 'pl-city' }),
  route('/compare', 'routes/compare.tsx', { id: 'pl-compare' }),
  route('/square-metres', 'routes/sqm.tsx', { id: 'pl-sqm' }),
  route('/data', 'routes/data.tsx', { id: 'pl-data' }),
  route('/support', 'routes/support.tsx', { id: 'pl-support' }),
  route('/accessibility', 'routes/accessibility.tsx', { id: 'pl-accessibility' }),
  route('/en', 'routes/home.tsx', { id: 'en-home' }),
  route('/en/cities', 'routes/cities.tsx', { id: 'en-cities' }),
  route('/en/city/:slug', 'routes/city.tsx', { id: 'en-city' }),
  route('/en/compare', 'routes/compare.tsx', { id: 'en-compare' }),
  route('/en/square-metres', 'routes/sqm.tsx', { id: 'en-sqm' }),
  route('/en/data', 'routes/data.tsx', { id: 'en-data' }),
  route('/en/support', 'routes/support.tsx', { id: 'en-support' }),
  route('/en/accessibility', 'routes/accessibility.tsx', { id: 'en-accessibility' }),
  route('*', 'routes/not-found.tsx', { id: 'not-found' }),
] satisfies RouteConfig;
