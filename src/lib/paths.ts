/*
 * The address of the current page in the other language, keeping the query
 * string, so the language switch lands on the same page.
 */

import { PAGES, type Lang } from './site';

export const counterpartPath = (pathname: string, search: string, target: Lang): string => {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  for (const paths of Object.values(PAGES)) {
    if (paths.pl === path || paths.en === path) return `${paths[target]}${search}`;
  }
  const plCity = /^\/miasto\/([^/]+)\/$/.exec(path);
  const enCity = /^\/en\/city\/([^/]+)\/$/.exec(path);
  const slug = plCity?.[1] ?? enCity?.[1];
  if (slug) return target === 'pl' ? `/miasto/${slug}/` : `/en/city/${slug}/`;
  return PAGES.home[target];
};
