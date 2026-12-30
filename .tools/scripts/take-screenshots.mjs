/*
 * Takes the README screenshots from a served build with Playwright: the home
 * page, a city card, the pay-to-square-metres page and a comparison, on desktop
 * and on a phone, in the light and the dark theme, into docs/screenshots/.
 *
 *   npm run build && npm run serve   (in another terminal)
 *   node .tools/scripts/take-screenshots.mjs
 */

import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const BASE = process.env.TEST_BASE_URL ?? 'http://localhost:3000';
const SHOTS = [
  ['home', '/en/'],
  ['city', '/en/city/leipzig-de/'],
  ['square-metres', '/en/square-metres/'],
  ['compare', '/en/compare/?c=krakow,wroclaw,gdansk'],
];
const SIZES = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };

mkdirSync('docs/screenshots', { recursive: true });
const browser = await chromium.launch();
for (const theme of ['light', 'dark']) {
  for (const [device, viewport] of Object.entries(SIZES)) {
    const context = await browser.newContext({
      viewport,
      colorScheme: theme,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    for (const [name, path] of SHOTS) {
      await page.goto(BASE + path, { waitUntil: 'networkidle' });
      await page.waitForTimeout(600);
      await page.screenshot({ path: `docs/screenshots/${name}-${device}-${theme}.png` });
    }
    await context.close();
  }
}
await browser.close();
