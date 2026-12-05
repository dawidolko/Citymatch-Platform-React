/*
 * Finishes the static export in build/client after React Router prerendered it.
 *
 * Copies the prerendered /404/ page to 404.html for GitHub Pages, writes
 * sitemap.xml with an hreflang pair for every page, adds the Content-Security-
 * Policy and Referrer-Policy meta tags (GitHub Pages sends no headers) with a
 * hash for each inline script, and fails the build when a
 * file the live site cannot work without is missing (CNAME, .nojekyll, the two
 * home pages, the European city list). The SPA fallback file gets a noindex
 * tag, and a sitemap lastmod is the data snapshot date for pages that show
 * city numbers and the last content commit for the rest.
 */

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { insertAfter } from './lib/inject.mjs';
import { NEW_CITY_PREFIX, OLD_CITY_PREFIX, STATIC_REDIRECTS } from './redirects.mjs';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join, relative, sep } from 'node:path';

const OUT = 'build/client';
const SITE = 'https://citymatch.dawidolko.pl';

const pagesIn = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return pagesIn(path);
    return name === 'index.html' ? [path] : [];
  });

const toUrlPath = (file) => {
  const rel = relative(OUT, file).split(sep).slice(0, -1).join('/');
  return rel ? `/${rel}/` : '/';
};

const counterpart = (path) => {
  const pairs = [
    ['/', '/en/'],
    ['/cities/', '/en/cities/'],
    ['/compare/', '/en/compare/'],
    ['/square-metres/', '/en/square-metres/'],
    ['/data/', '/en/data/'],
    ['/support/', '/en/support/'],
    ['/accessibility/', '/en/accessibility/'],
  ];
  for (const [pl, en] of pairs) {
    if (path === pl) return { pl, en };
    if (path === en) return { pl, en };
  }
  const plCity = /^\/city\/([^/]+)\/$/.exec(path);
  if (plCity) return { pl: path, en: `/en/city/${plCity[1]}/` };
  const enCity = /^\/en\/city\/([^/]+)\/$/.exec(path);
  if (enCity) return { pl: `/city/${enCity[1]}/`, en: path };
  return null;
};

const htmlFiles = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === 'a11y' ? [] : htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });

const policyFor = (html) => {
  const hashes = [
    ...html.matchAll(
      /<script(?![^>]*\ssrc=)(?![^>]*type="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/g,
    ),
  ].map((match) => `'sha256-${createHash('sha256').update(match[1]).digest('base64')}'`);
  return [
    "default-src 'self'",
    `script-src 'self' ${[...new Set(hashes)].join(' ')}`.trim(),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
};

const secure = (file) => {
  const html = readFileSync(file, 'utf8');
  const tags = `<meta http-equiv="Content-Security-Policy" content="${policyFor(html)}"/><meta name="referrer" content="strict-origin-when-cross-origin"/>`;
  writeFileSync(file, insertAfter(html, /<meta name="viewport"[^>]*>/, tags));
};

const required = [
  'favicon.ico',
  'favicon.svg',
  'og-default.png',
  'CNAME',
  '.nojekyll',
  'index.html',
  'en/index.html',
  '404/index.html',
  'data/europe.json',
];
const missing = required.filter((file) => !existsSync(join(OUT, file)));
if (missing.length) {
  console.error(`[postbuild] missing from ${OUT}: ${missing.join(', ')}`);
  process.exit(1);
}

for (const file of htmlFiles(OUT)) secure(file);
copyFileSync(join(OUT, '404', 'index.html'), join(OUT, '404.html'));

const today = new Date().toISOString().slice(0, 10);
const dataDate =
  JSON.parse(readFileSync('data/cities.json', 'utf8')).generatedAt?.slice(0, 10) ?? today;
const contentDate = (() => {
  try {
    const date = execFileSync('git', ['log', '-1', '--format=%cs', '--', 'lang', 'src'], {
      encoding: 'utf8',
    }).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : today;
  } catch {
    return today;
  }
})();
const STATIC_PAGES = /^(\/en)?\/(support|accessibility)\/$/;
const lastmod = (path) => (STATIC_PAGES.test(path) ? contentDate : dataDate);

const fallback = join(OUT, '__spa-fallback.html');
if (existsSync(fallback)) {
  const html = readFileSync(fallback, 'utf8');
  if (!html.includes('name="robots"')) {
    writeFileSync(fallback, insertAfter(html, '<head>', '<meta name="robots" content="noindex"/>'));
  }
}
const entries = pagesIn(OUT)
  .map(toUrlPath)
  .filter((path) => path !== '/404/')
  .sort()
  .map((path) => {
    const pair = counterpart(path);
    const links = pair
      ? [
          `    <xhtml:link rel="alternate" hreflang="pl" href="${SITE}${pair.pl}"/>`,
          `    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${pair.en}"/>`,
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${pair.pl}"/>`,
        ].join('\n')
      : '';
    return `  <url>\n    <loc>${SITE}${path}</loc>\n    <lastmod>${lastmod(path)}</lastmod>\n${links}\n  </url>`;
  });

writeFileSync(
  join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`,
);

const redirectTable = { ...STATIC_REDIRECTS };
for (const file of pagesIn(join(OUT, NEW_CITY_PREFIX.slice(1, -1)))) {
  const slug = toUrlPath(file).split('/').filter(Boolean).at(-1);
  redirectTable[`${OLD_CITY_PREFIX}${slug}/`] = `${NEW_CITY_PREFIX}${slug}/`;
}

const redirectPage = (target) =>
  `<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><title>Citymatch</title><meta http-equiv="refresh" content="0; url=${target}"/><link rel="canonical" href="${SITE}${target}"/><meta name="robots" content="noindex"/></head><body><p><a href="${target}">${SITE}${target}</a></p></body></html>\n`;

for (const [from, to] of Object.entries(redirectTable)) {
  const dir = join(OUT, from);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), redirectPage(to));
}

console.log(`[postbuild] ${Object.keys(redirectTable).length} redirect pages written`);
console.log(`[postbuild] ${entries.length} pages in the sitemap, 404.html written`);
