/*
 * Resizes the hero photograph into AVIF, WebP and JPEG at three widths in
 * public/img/. The source is a CC0 photograph from Wikimedia Commons (see
 * public/credits.json); pass its path as the first argument.
 *
 *   node .tools/scripts/make-hero-images.mjs path/to/warsaw-dusk.jpg
 */

import sharp from 'sharp';

const source = process.argv[2];
if (!source) {
  console.error('usage: make-hero-images.mjs <source.jpg>');
  process.exit(1);
}

for (const width of [640, 1024, 1600]) {
  const height = Math.round((width * 9) / 16);
  const base = sharp(source).resize(width, height, { fit: 'cover', position: 'centre' });
  await base.clone().avif({ quality: 42, effort: 6 }).toFile(`public/img/hero-${width}.avif`);
  await base.clone().webp({ quality: 66 }).toFile(`public/img/hero-${width}.webp`);
  await base.clone().jpeg({ quality: 68, mozjpeg: true }).toFile(`public/img/hero-${width}.jpg`);
}
