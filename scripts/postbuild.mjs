/*
 * Finishes the static export in build/client after React Router prerendered it.
 *
 * Copies the prerendered /404/ page to 404.html for GitHub Pages, writes
 * sitemap.xml with an hreflang pair for every page, adds the Content-Security-
 * Policy and Referrer-Policy meta tags (GitHub Pages sends no headers) with a
 * hash for each inline script, and fails the build when a
 * file the live site cannot work without is missing (CNAME, .nojekyll, the two
 * home pages, the European city list).
 */

import { createHash } from 'node:crypto';
import {
  copyFileSync,
  existsSync,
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
    ['/miasta/', '/en/cities/'],
    ['/porownaj/', '/en/compare/'],
    ['/metry/', '/en/square-metres/'],
    ['/dane/', '/en/data/'],
    ['/wsparcie/', '/en/support/'],
    ['/dostepnosc/', '/en/accessibility/'],
  ];
  for (const [pl, en] of pairs) {
    if (path === pl) return { pl, en };
    if (path === en) return { pl, en };
  }
  const plCity = /^\/miasto\/([^/]+)\/$/.exec(path);
  if (plCity) return { pl: path, en: `/en/city/${plCity[1]}/` };
  const enCity = /^\/en\/city\/([^/]+)\/$/.exec(path);
  if (enCity) return { pl: `/miasto/${enCity[1]}/`, en: path };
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
  writeFileSync(file, html.replace(/(<meta name="viewport"[^>]*>)/, `$1${tags}`));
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
    return `  <url>\n    <loc>${SITE}${path}</loc>\n    <lastmod>${today}</lastmod>\n${links}\n  </url>`;
  });

writeFileSync(
  join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`,
);

console.log(`[postbuild] ${entries.length} pages in the sitemap, 404.html written`);
