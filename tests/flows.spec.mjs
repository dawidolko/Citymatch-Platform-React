/*
 * Flow tests in a real browser: the hero shows a number with its date, the
 * weights re-rank and land in the URL (also from the keyboard), a score opens
 * its explanation, a city is found without its accents, tables sort from their
 * headers, the chart has its table, the mobile menu opens, traps focus and
 * closes on Escape, the floating buttons slide away on a phone and cover nothing
 * at the end of the page, no page scrolls sideways at six widths in either theme,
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

const pay = page.getByRole('slider', { name: 'Pay' });
await pay.focus();
await page.keyboard.press('ArrowLeft');
await page.waitForURL(/pay=4/);
check((await pay.getAttribute('aria-valuetext'))?.length > 0, 'a slider speaks its value in words');

const focused = (locator) => locator.evaluate((el) => el === document.activeElement);
const score = page.getByRole('button', { name: /Show how it adds up/ }).first();
await score.click();
const details = page.getByRole('dialog', { name: /of 100 points/ });
await details.waitFor();
check((await details.locator('li').count()) > 0, 'a score lists the criteria behind it');
await page.keyboard.press('Escape');
await details.waitFor({ state: 'detached' });
check(await focused(score), 'focus returns to the score');

await page.goto(BASE + '/en/compare/', { waitUntil: 'networkidle' });
for (const [label, typed, name] of [
  ['City 1', 'lodz', 'Łódź'],
  ['City 2', 'munchen', 'München'],
]) {
  const field = page.getByRole('combobox', { name: label });
  await field.fill(typed);
  await page.getByRole('option').first().waitFor();
  await page.keyboard.press('Enter');
  check((await field.inputValue()) === name, `"${typed}" picks ${name}`);
}
await page.waitForURL(/lodz.*munchen/);
check(await page.getByRole('table').isVisible(), 'two picked cities are compared');

for (const key of ['Tab', 'Shift+Tab']) {
  await page.getByRole('combobox', { name: 'City 3 (optional)' }).click();
  await page.getByRole('listbox').waitFor();
  await page.keyboard.press(key);
  await page.getByRole('listbox').waitFor({ state: 'detached' });
  check(
    await page.evaluate(
      () =>
        document.activeElement !== document.body &&
        !document.activeElement?.closest('[aria-hidden="true"], [inert]'),
    ),
    `${key} closes the list and reaches a visible control`,
  );
}

await page.goto(BASE + '/en/cities/', { waitUntil: 'networkidle' });
const payHead = page.getByRole('columnheader', { name: 'Pay' });
await payHead.getByRole('button').click();
check((await payHead.getAttribute('aria-sort')) === 'descending', 'a header sorts the table');
await payHead.getByRole('button').click();
check((await payHead.getAttribute('aria-sort')) === 'ascending', 'a second press turns it round');

await page.goto(BASE + '/en/square-metres/', { waitUntil: 'networkidle' });
await page.getByRole('tab', { name: 'Chart' }).first().focus();
await page.keyboard.press('ArrowRight');
await page.keyboard.press('Enter');
check(await page.getByRole('table').first().isVisible(), 'the chart has its table one tab away');
await context.close();

const phone = await browser.newContext({ viewport: { width: 390, height: 800 } });
page = await phone.newPage();
await page.goto(BASE + '/en/', { waitUntil: 'networkidle' });
const opener = page.getByRole('button', { name: 'Open the menu' });
await opener.click();
const menu = page.getByRole('dialog', { name: 'Menu' });
await menu.waitFor();
check(await menu.isVisible(), 'menu opens');
for (let i = 0; i < 12; i += 1) await page.keyboard.press('Tab');
check(
  await page.evaluate(() => Boolean(document.activeElement?.closest('[role="dialog"]'))),
  'focus stays in the menu',
);
await page.keyboard.press('Escape');
await menu.waitFor({ state: 'detached' });
check((await menu.count()) === 0, 'Escape closes the menu');
check(await focused(opener), 'focus returns to the button');
await opener.click();
await menu.locator('nav a').nth(1).click();
await page.waitForURL(/\/en\/cities\//);
await menu.waitFor({ state: 'detached' });
check((await menu.count()) === 0, 'menu closes on navigation');
await phone.close();

for (const reducedMotion of ['no-preference', 'reduce']) {
  const size = { width: 390, height: 800 };
  const ctx = await browser.newContext({ viewport: size, reducedMotion });
  const p = await ctx.newPage();
  await p.goto(BASE + '/en/compare/', { waitUntil: 'networkidle' });
  const boxes = () =>
    p.$$eval('.supb__toggle, .a11yp__toggle', (nodes) =>
      nodes.map((node) => {
        const { left, right, top, bottom } = node.getBoundingClientRect();
        return { left, right, top, bottom };
      }),
    );
  const scrollTo = async (top) => {
    await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top);
    await p.waitForTimeout(400);
  };
  const shown = async () => (await boxes()).every((box) => box.top < size.height);
  const start = await boxes();
  check(
    start.length === 2 && start.every((box) => box.left > 300 && box.right <= size.width),
    `floating buttons stand in the right corner of a phone (${reducedMotion})`,
  );
  await scrollTo(900);
  check(
    (await boxes()).every((box) => box.top >= size.height),
    `floating buttons leave the screen while the page is read (${reducedMotion})`,
  );
  await scrollTo(700);
  check(await shown(), `floating buttons come back on the way up (${reducedMotion})`);
  await scrollTo(1100);
  await p.focus('.a11yp__toggle');
  await p.waitForTimeout(400);
  check(await shown(), `floating buttons come back for the keyboard (${reducedMotion})`);
  await p.evaluate(() => document.activeElement.blur());
  await scrollTo(1e6);
  check(await shown(), `floating buttons are back at the end of the page (${reducedMotion})`);
  const covered = await p.$$eval(
    '.site-footer :is(p, a, button)',
    (nodes, buttons) =>
      nodes
        .filter((node) => {
          const box = node.getBoundingClientRect();
          return buttons.some(
            (button) =>
              box.width > 0 &&
              box.right > button.left &&
              box.left < button.right &&
              box.bottom > button.top &&
              box.top < button.bottom,
          );
        })
        .map((node) => node.textContent.trim().slice(0, 30)),
    await boxes(),
  );
  check(covered.length === 0, `floating buttons cover the footer: ${covered.join(', ')}`);
  await ctx.close();
}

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
