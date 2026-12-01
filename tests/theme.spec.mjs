/*
 * Theme tests: the system preference decides until the reader chooses, the
 * toggle switches and remembers the choice across a reload, and the choice
 * wins over the system preference.
 */

import { chromium } from 'playwright';
import { BASE } from './pages.mjs';

const browser = await chromium.launch();
let failures = 0;
const check = (ok, message) => {
  if (!ok) {
    failures += 1;
    console.error(`FAIL ${message}`);
  }
};
const bg = (page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

const dark = await browser.newContext({ colorScheme: 'dark' });
let page = await dark.newPage();
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
const darkBg = await bg(page);
await page.getByRole('button', { name: /jasny|light/i }).click();
check((await page.locator('html').getAttribute('data-theme')) === 'light', 'toggle sets light');
check((await bg(page)) !== darkBg, 'light background differs from dark');
await page.reload({ waitUntil: 'networkidle' });
check(
  (await page.locator('html').getAttribute('data-theme')) === 'light',
  'choice survives reload',
);
await dark.close();

const light = await browser.newContext({ colorScheme: 'light' });
page = await light.newPage();
await page.goto(BASE + '/en/', { waitUntil: 'networkidle' });
await page.getByRole('button', { name: /dark/i }).click();
check((await page.locator('html').getAttribute('data-theme')) === 'dark', 'toggle sets dark');
await light.close();

await browser.close();
if (failures) process.exit(1);
console.log('theme: ok');
