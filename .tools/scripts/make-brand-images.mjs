/*
 * Renders the raster brand images from public/favicon.svg and an inline
 * poster: favicon.ico, favicon-96.png, apple-touch-icon.png, icon-192.png,
 * icon-512.png, og-default.png (1200 x 630) and the README banner.
 *
 *   node .tools/scripts/make-brand-images.mjs
 *
 * Run it only when the mark or the poster changes; the results are committed.
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const mark = readFileSync('public/favicon.svg');
const png = (size) => sharp(mark, { density: 600 }).resize(size, size).png().toBuffer();

const ico = (image) => {
  const head = Buffer.alloc(22);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(1, 4);
  head.writeUInt8(48, 6);
  head.writeUInt8(48, 7);
  head.writeUInt16LE(1, 10);
  head.writeUInt16LE(32, 12);
  head.writeUInt32LE(image.length, 14);
  head.writeUInt32LE(22, 18);
  return Buffer.concat([head, image]);
};

const towers = [
  [60, 330, 90],
  [160, 250, 110],
  [280, 190, 120],
  [410, 290, 100],
  [520, 220, 130],
  [660, 310, 90],
  [760, 260, 110],
  [880, 330, 80],
  [970, 240, 120],
  [1100, 300, 90],
]
  .map(([x, full, w]) => {
    const h = Math.round(full * 0.62);
    const rows = Array.from(
      { length: Math.floor(h / 46) },
      (_, i) =>
        `<path d="M${x + 18} ${600 - h + 30 + i * 46}h${w - 36}" stroke="#172230" stroke-width="5" stroke-linecap="round" opacity="0.55"/>`,
    ).join('');
    return `<rect x="${x}" y="${600 - h}" width="${w}" height="${h}" fill="#ffffff" stroke="#172230" stroke-width="4"/>${rows}`;
  })
  .join('');

const poster = (width, height) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#f6f8fb"/><rect x="0" y="400" width="1200" height="230" fill="#d3f0e0"/>${towers}<path d="M0 600H1200" stroke="#172230" stroke-width="5"/><rect x="60" y="56" width="132" height="132" rx="36" fill="#fbf0be" stroke="#172230" stroke-width="5"/><g transform="translate(60 56) scale(3.3)"><path d="M8 31V20h7v11M15 31V10h9v21M24 31V16h8v15M6 31h28" fill="none" stroke="#172230" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></g><text x="220" y="146" font-family="Helvetica Neue, Arial, sans-serif" font-weight="800" font-size="92" fill="#172230">Citymatch</text><text x="60" y="262" font-family="Helvetica Neue, Arial, sans-serif" font-weight="700" font-size="54" fill="#172230">Find the city that fits your life</text><text x="60" y="326" font-family="Helvetica Neue, Arial, sans-serif" font-size="32" fill="#46546a">Rank Polish and European cities on what matters to you</text></svg>`;

writeFileSync('public/favicon.ico', ico(await png(48)));
writeFileSync('public/favicon-96.png', await png(96));
writeFileSync('public/apple-touch-icon.png', await png(180));
writeFileSync('public/icon-192.png', await png(192));
writeFileSync('public/icon-512.png', await png(512));
writeFileSync(
  'public/og-default.png',
  await sharp(Buffer.from(poster(1200, 630)))
    .png({ compressionLevel: 9 })
    .toBuffer(),
);
mkdirSync('docs/readme', { recursive: true });
writeFileSync(
  'docs/readme/banner.webp',
  await sharp(Buffer.from(poster(1200, 630)))
    .webp({ quality: 88 })
    .toBuffer(),
);
