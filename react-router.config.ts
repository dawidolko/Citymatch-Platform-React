/*
 * React Router framework configuration.
 *
 * The site has no server: ssr is off and every route is prerendered at build
 * time into build/client, which GitHub Pages serves as it is. The list of
 * prerendered paths comes from the static pages plus one page per city in
 * data/cities.json, in both languages.
 */

import type { Config } from '@react-router/dev/config';
import { readFileSync } from 'node:fs';

type CityRef = { slug: string; plSlug?: string | null };

const cityPaths = (): string[] => {
  const data = JSON.parse(readFileSync('data/cities.json', 'utf8')) as {
    pl: CityRef[];
    eu: CityRef[];
  };
  const slugs = [
    ...data.pl.map((c) => c.slug),
    ...data.eu.filter((c) => !c.plSlug).map((c) => c.slug),
  ];
  return slugs.flatMap((slug) => [`/city/${slug}`, `/en/city/${slug}`]);
};

export default {
  appDirectory: 'src',
  ssr: false,
  async prerender() {
    return [
      '/',
      '/cities',
      '/compare',
      '/square-metres',
      '/data',
      '/support',
      '/accessibility',
      '/en',
      '/en/cities',
      '/en/compare',
      '/en/square-metres',
      '/en/data',
      '/en/support',
      '/en/accessibility',
      '/404',
      ...cityPaths(),
    ];
  },
} satisfies Config;
