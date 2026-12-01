/*
 * Crawl of the built site in build/client (no server needed): every internal
 * link and every canonical or hreflang address resolves to a built file, every
 * old Polish path redirects to a page that exists, the hreflang pairs are
 * reciprocal, and no Polish slug remains in the links of any page.
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { NEW_CITY_PREFIX, OLD_CITY_PREFIX, STATIC_REDIRECTS } from '../scripts/redirects.mjs';

const OUT = 'build/client';
const SITE = 'https://citymatch.dawidolko.pl';
let failures = 0;
const fail = (message) => {
  failures += 1;
  if (failures <= 30) console.error(`FAIL ${message}`);
};

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const resolves = (url) => {
  const path = url.split('#')[0].split('?')[0];
  if (!path || path === '/') return existsSync(join(OUT, 'index.html'));
  const file = join(OUT, path);
  if (path.endsWith('/')) return existsSync(join(file, 'index.html'));
  return existsSync(file) || existsSync(join(file, 'index.html'));
};

const pages = walk(OUT).filter((f) => f.endsWith('index.html'));
const redirects = new Map();
const alternates = new Map();
let linkCount = 0;

for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const path = '/' + relative(OUT, file).split(sep).slice(0, -1).join('/') + '/';
  const here = path === '//' ? '/' : path;
  if (html.includes('http-equiv="refresh"')) {
    redirects.set(here, /url=([^"]+)"/.exec(html)?.[1]);
    continue;
  }
  const hrefs = [...html.matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)].map((m) => m[1]);
  for (const href of hrefs) {
    if (!href.startsWith('/') || href.startsWith('//')) continue;
    linkCount += 1;
    if (!resolves(href)) fail(`${here} links to ${href}, which does not exist`);
    if (/^(\/en)?\/(miast|porownaj|metry|dane|wsparcie|dostepnosc)/.test(href)) {
      fail(`${here} still links to the Polish path ${href}`);
    }
  }
  const tags = [...html.matchAll(/<link[^>]+rel="(canonical|alternate)"[^>]*>/g)].map((m) => m[0]);
  for (const tag of tags) {
    const href = /href="([^"]+)"/.exec(tag)?.[1];
    if (!href?.startsWith(SITE)) continue;
    if (!resolves(href.slice(SITE.length))) fail(`${here}: ${href} in the head does not exist`);
    const lang = /hrefLang="([^"]+)"|hreflang="([^"]+)"/i.exec(tag);
    const code = lang?.[1] ?? lang?.[2];
    if (code === 'pl' || code === 'en') {
      alternates.set(here, { ...(alternates.get(here) ?? {}), [code]: href.slice(SITE.length) });
    }
  }
}

for (const [here, pair] of alternates) {
  for (const other of Object.values(pair)) {
    const back = alternates.get(other);
    if (!back || back.pl !== pair.pl || back.en !== pair.en) {
      fail(`hreflang of ${here} is not reciprocal with ${other}`);
    }
  }
}

for (const [from, to] of Object.entries(STATIC_REDIRECTS)) {
  if (redirects.get(from) !== to || !resolves(to))
    fail(`old path ${from} does not redirect to ${to}`);
}
const oldCities = [...redirects.keys()].filter((p) => p.startsWith(OLD_CITY_PREFIX));
if (oldCities.length < 800) fail(`only ${oldCities.length} old city paths redirect`);
for (const old of oldCities) {
  const to = redirects.get(old);
  if (!to?.startsWith(NEW_CITY_PREFIX) || !resolves(to)) fail(`old city path ${old} -> ${to}`);
}

const sitemap = readFileSync(join(OUT, 'sitemap.xml'), 'utf8');
for (const old of redirects.keys()) {
  if (sitemap.includes(`<loc>${SITE}${old}</loc>`)) fail(`${old} is in the sitemap`);
}
for (const loc of [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])) {
  if (!resolves(loc.slice(SITE.length))) fail(`sitemap lists ${loc}, which does not exist`);
}

if (failures) process.exit(1);
console.log(
  `crawl: ${pages.length - redirects.size} pages, ${linkCount} internal links, ${redirects.size} redirects, ${alternates.size} hreflang pairs ok`,
);
