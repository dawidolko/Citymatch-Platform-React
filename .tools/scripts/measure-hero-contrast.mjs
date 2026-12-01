/*
 * Measures the contrast of the white hero text over the photograph: the text
 * is made transparent, the hero is screenshotted, and the lightest pixel
 * behind each text box (the worst case for white text) is compared with white.
 * Fails below 4.5:1.
 *
 *   node .tools/scripts/measure-hero-contrast.mjs   (needs a served build)
 */

import { chromium } from 'playwright';
import sharp from 'sharp';

const BASE = process.env.TEST_BASE_URL ?? 'http://localhost:3000';
const lin = (c) => {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);

const browser = await chromium.launch();
let worst = Infinity;
for (const width of [360, 768, 1024, 1440]) {
  const page = await (await browser.newContext({ viewport: { width, height: 1000 } })).newPage();
  await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });
  await page.addStyleTag({
    content: '#hero-title, #hero-title ~ *:not(div), .hero-text { color: transparent !important }',
  });
  const boxes = await page.evaluate(() =>
    ['#hero-title', '#hero-title + p'].flatMap((sel) => {
      const range = document.createRange();
      range.selectNodeContents(document.querySelector(sel));
      return [...range.getClientRects()].map((r) => ({ x: r.x, y: r.y, w: r.width, h: r.height }));
    }),
  );
  const shot = await page.screenshot();
  const { data, info } = await sharp(shot).raw().toBuffer({ resolveWithObject: true });
  for (const box of boxes.filter(Boolean)) {
    let max = 0;
    for (let y = Math.floor(box.y); y < box.y + box.h; y += 2) {
      for (let x = Math.floor(box.x); x < box.x + box.w; x += 2) {
        const i = (y * info.width + x) * info.channels;
        max = Math.max(max, lum(data[i], data[i + 1], data[i + 2]));
      }
    }
    worst = Math.min(worst, 1.05 / (max + 0.05));
  }
  await page.close();
}
await browser.close();
console.log(`lowest contrast of white text over the photo: ${worst.toFixed(2)}:1`);
if (worst < 4.5) process.exit(1);
