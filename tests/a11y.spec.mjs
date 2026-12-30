/*
 * Accessibility audit: axe (WCAG 2.0 to 2.2 level A and AA rules) on every
 * main page in both themes, and with each kind of popup open, plus a check of
 * one h1 and the landmarks. While a combobox list is open, Base UI hides the
 * page behind it from screen readers and leaves its links in place, so the rule
 * aria-hidden-focus is off for that popup alone; the flow tests check that Tab
 * closes the list and never lands on a hidden element. Run
 * against a served build: npm run build && npm run serve, then
 * node tests/a11y.spec.mjs
 */

import { AxeBuilder } from '@axe-core/playwright';
import { chromium } from 'playwright';
import { BASE, PAGES } from './pages.mjs';

const browser = await chromium.launch();
let failures = 0;

const POPUPS = [
  [1280, '/en/', (page) => page.getByRole('button', { name: /Show how it adds up/ }).first()],
  [1280, '/en/', (page) => page.getByRole('button', { name: /: what it measures$/ }).first()],
  [
    1280,
    '/en/compare/',
    (page) => page.getByRole('combobox', { name: 'City 1' }),
    ['aria-hidden-focus'],
  ],
  [390, '/en/cities/', (page) => page.getByRole('combobox', { name: 'Sort by' })],
  [390, '/en/', (page) => page.getByRole('button', { name: 'Open the menu' })],
];

const audit = async (page, where, skipped = []) => {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .disableRules(skipped)
    .analyze();
  for (const v of violations) {
    failures += 1;
    console.error(`FAIL ${where}: ${v.id} (${v.nodes.length}) ${v.nodes[0]?.target}`);
  }
};

for (const theme of ['light', 'dark']) {
  const context = await browser.newContext({ colorScheme: theme });
  for (const path of PAGES) {
    const page = await context.newPage();
    const response = await page.goto(BASE + path, { waitUntil: 'networkidle' });
    if (!response || response.status() !== 200) {
      console.error(`FAIL ${theme} ${path}: HTTP ${response?.status()}`);
      failures += 1;
    }
    await audit(page, `${theme} ${path}`);
    const h1 = await page.locator('h1').count();
    const mains = await page.locator('main').count();
    if (h1 !== 1 || mains !== 1) {
      console.error(`FAIL ${theme} ${path}: ${h1} h1, ${mains} main`);
      failures += 1;
    }
    await page.close();
  }
  for (const [width, path, opener, skipped] of POPUPS) {
    const page = await context.newPage();
    await page.setViewportSize({ width, height: 900 });
    await page.goto(BASE + path, { waitUntil: 'networkidle' });
    const button = opener(page);
    await button.click();
    await page.locator(':is([role="dialog"], [role="listbox"]):visible').first().waitFor();
    await page.waitForTimeout(400);
    await audit(page, `${theme} ${path} with a popup at ${width}px`, skipped);
    await page.close();
  }
  await context.close();
}

await browser.close();
if (failures) process.exit(1);
console.log(`axe: ${PAGES.length * 2} page views and ${POPUPS.length * 2} open popups clean`);
