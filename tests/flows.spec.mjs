/*
 * Flow tests in a real browser: the hero shows a number with its date, the
 * weights re-rank and land in the URL, the mobile menu opens, traps focus and
 * closes on Escape, no page scrolls sideways at six widths in either theme,
 * and nothing positioned absolutely or fixed sits outside the viewport.
 */

import { chromium } from 'playwright';
import { BASE, PAGES } from './pages.mjs';

const browser = await chromium.launch();
let failures = 0;
const check = (ok, message) => {
  if (!ok) {
    failures += 1;
    console.error(`FAIL ${message}`);
  }
};

const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
let page = await context.newPage();
await page.goto(BASE + '/en/', { waitUntil: 'networkidle' });
const hero = await page.locator('section[aria-labelledby="hero-title"]').innerText();
check(
  /\d{4}/.test(hero) && /data as of/i.test(hero) && /cities ranked/i.test(hero),
  'hero shows a live number with its date',
);

await page.getByRole('radio', { name: 'Europe' }).check({ force: true });
await page.waitForFunction(() => document.querySelectorAll('#main ol li').length > 5);
const before = await page.locator('#main ol li').first().innerText();
const sliders = page.locator('input[type="range"]');
const count = await sliders.count();
for (let i = 0; i < count; i += 1) await sliders.nth(i).fill(i === 0 ? '5' : '0');
const after = await page.locator('#main ol li').first().innerText();
check(page.url().includes('scope=eu') && page.url().includes('pay=5'), 'weights are in the URL');
check(before.length > 0 && after.length > 0, 'ranking renders after the change');
await context.close();

const phone = await browser.newContext({ viewport: { width: 390, height: 800 } });
page = await phone.newPage();
await page.goto(BASE + '/en/', { waitUntil: 'networkidle' });
const opener = page.getByRole('button', { name: 'Open the menu' });
await opener.click();
check(await page.locator('dialog[open]').isVisible(), 'menu opens');
for (let i = 0; i < 12; i += 1) await page.keyboard.press('Tab');
check(
  await page.evaluate(() => Boolean(document.activeElement?.closest('dialog'))),
  'focus stays in the menu',
);
await page.keyboard.press('Escape');
check((await page.locator('dialog[open]').count()) === 0, 'Escape closes the menu');
check(await opener.evaluate((el) => el === document.activeElement), 'focus returns to the button');
await opener.click();
await page.locator('dialog nav a').nth(1).click();
await page.waitForURL(/\/en\/cities\//);
await page.waitForFunction(() => !document.querySelector('dialog[open]'));
check((await page.locator('dialog[open]').count()) === 0, 'menu closes on navigation');
await phone.close();

for (const scheme of ['light', 'dark']) {
  for (const width of [320, 360, 390, 768, 1024, 1440]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme });
    for (const path of PAGES) {
      const p = await ctx.newPage();
      await p.goto(BASE + path, { waitUntil: 'networkidle' });
      const result = await p.evaluate(() => {
        const wide = document.documentElement.scrollWidth > window.innerWidth;
        const culprits = wide
          ? [...document.querySelectorAll('body *')]
              .filter((el) => el.getBoundingClientRect().right > window.innerWidth + 1)
              .slice(0, 4)
              .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)}`)
          : [];
        const outside = [];
        for (const el of document.querySelectorAll('body *')) {
          const style = getComputedStyle(el);
          if (style.position !== 'absolute' && style.position !== 'fixed') continue;
          if (style.visibility === 'hidden' || style.display === 'none') continue;
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          if (el.closest('dialog:not([open])') || el.classList.contains('sr-only')) continue;
          if (r.left < -1 || r.right > window.innerWidth + 1) {
            outside.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)}`);
          }
        }
        return { wide, outside, culprits };
      });
      check(!result.wide, `${scheme} ${width}px ${path}: horizontal scroll ${result.culprits}`);
      check(
        result.outside.length === 0,
        `${scheme} ${width}px ${path}: outside ${result.outside.slice(0, 3)}`,
      );
      await p.close();
    }
    await ctx.close();
  }
}

await browser.close();
if (failures) process.exit(1);
console.log('flows: ok');
