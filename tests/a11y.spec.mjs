/*
 * Accessibility audit: axe (WCAG 2.0 to 2.2 level A and AA rules) on every
 * main page in both themes, plus a check of one h1 and the landmarks. Run
 * against a served build: npm run build && npm run serve, then
 * node tests/a11y.spec.mjs
 */

import { AxeBuilder } from '@axe-core/playwright';
import { chromium } from 'playwright';
import { BASE, PAGES } from './pages.mjs';

const browser = await chromium.launch();
let failures = 0;

for (const theme of ['light', 'dark']) {
  const context = await browser.newContext({ colorScheme: theme });
  for (const path of PAGES) {
    const page = await context.newPage();
    const response = await page.goto(BASE + path, { waitUntil: 'networkidle' });
    if (!response || response.status() !== 200) {
      console.error(`FAIL ${theme} ${path}: HTTP ${response?.status()}`);
      failures += 1;
    }
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const h1 = await page.locator('h1').count();
    const mains = await page.locator('main').count();
    if (h1 !== 1 || mains !== 1) {
      console.error(`FAIL ${theme} ${path}: ${h1} h1, ${mains} main`);
      failures += 1;
    }
    for (const v of violations) {
      failures += 1;
      console.error(`FAIL ${theme} ${path}: ${v.id} (${v.nodes.length}) ${v.nodes[0]?.target}`);
    }
    await page.close();
  }
  await context.close();
}

await browser.close();
if (failures) process.exit(1);
console.log(`axe: ${PAGES.length * 2} page views clean`);
