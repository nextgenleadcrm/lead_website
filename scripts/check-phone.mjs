// Walks through every stop of the phone on /mobile-app in Chrome, by clicking what the ring marks, at four widths at once.
// Needs npm run dev. node scripts/check-phone.mjs [folder for pictures]
import puppeteer from 'puppeteer-core';
import { CHROME } from './demo-api.mjs';
import { HI_LIVE } from '../src/i18n/hi-live.ts';
// --hi: the same on the Hindi page
const args = process.argv.slice(2).filter((a) => a !== '--hi'), hindi = process.argv.includes('--hi');
const says = (text, n = {}) => (hindi ? HI_LIVE[text] : text).replace(/\{(\w+)\}/g, (_, k) => n[k]);
const out = args[0], url = `http://localhost:8124${hindi ? '/hi' : ''}/mobile-app`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const problems = [];
async function walk(role, width, height, { touch = false, still = false, keys = false } = {}) {
  const name = `${width}${still ? '-still' : ''}${keys ? '-keys' : ''}-${role}`, page = await (await browser.createBrowserContext()).newPage();
  const bad = (t) => problems.push(`${name}: ${t}`);
  page.on('pageerror', (e) => bad(`page error ${e}`));
  await page.setViewport({ width, height, isMobile: touch, hasTouch: touch });
  if (still) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(url, { waitUntil: 'load' }); await page.waitForSelector('#phone.on');
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; document.querySelector('.big-phone').scrollIntoView({ block: innerWidth > 760 ? 'center' : 'start' }); });
  const shot = (n) => (out ? page.screenshot({ path: `${out}/${name}-${n}.png` }) : null);
  const hit = async (sel) => {
    if (keys) {
      // Tab until the marked control has the focus, then Enter
      for (let i = 0; i < 60; i++) {
        const on = await page.evaluate((q) => { const el = document.querySelector(q), f = document.activeElement; return !el || el === f || (el.dataset.do === 'box' && el.contains(f) && f.tagName === 'TEXTAREA'); }, sel);
        if (on) return page.keyboard.press('Enter');
        await page.keyboard.press('Tab');
      }
      return bad(`${sel} cannot be reached with Tab: ${await page.$eval(sel, (e) => e.dataset.do).catch(() => 'gone')}`);
    }
    const at = await page.evaluate((q) => {
      const el = document.querySelector(q); if (!el) return null;
      // As a visitor would: scroll inside the phone only
      const list = el.closest('.scroll'); if (list) { const a = el.getBoundingClientRect(), r = list.getBoundingClientRect(); if (a.bottom > r.bottom) list.scrollTop += a.bottom - r.bottom; if (a.top < r.top) list.scrollTop -= r.top - a.top; }
      const b = el.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2, top = document.elementFromPoint(x, y);
      return { x, y, ok: el.contains(top) || top?.closest(q) === el, over: top?.className, h: b.height, w: b.width };
    }, sel);
    if (!at) return bad(`${sel} is not there`);
    if (!at.ok) bad(`${sel} is covered by ${at.over}`);
    if (touch) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y);
  };
  {
    if (role === 'manager') await page.click('[name=phone-role][value=manager]');
    for (const stop of await page.$$eval('.stops li:not([hidden]) [data-stop]', (l) => l.map((x) => x.dataset.stop))) {
      if (stop === 'book' && role === 'rep') { await page.click(`[data-stop=book]`); await wait(100); if (await page.$eval('[data-clinic]', (b) => b.hidden)) bad('no offer to switch to the clinic'); await page.click('[data-clinic]'); }
      else await page.evaluate((q) => document.querySelector(q).click(), `[data-stop=${stop}]`);
      let clicks = 0;
      if (!still) await wait(500); // the page moves to the phone
      for (let i = 0; i < (stop === 'late' ? 110 : 48); i++) {
        await wait(still ? 120 : 220);
        if (await page.$eval(`[data-stop=${stop}]`, (b) => b.classList.contains('done'))) break;
        if (await page.$('[data-app] .ring')) { if (clicks++ > 9) break; await hit('[data-app] .ring'); }
      }
      if (!await page.$eval(`[data-stop=${stop}]`, (b) => b.classList.contains('done'))) bad(`${stop} did not finish`);
      await wait(still ? 150 : 900);
      await shot(stop);
      const wide = await page.evaluate(() => {
        const app = document.querySelector('[data-app]'), r = app.getBoundingClientRect();
        const past = [...app.querySelectorAll('*')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && b.right > r.right + 1 && !e.closest('.chips, .strip > div, svg'); });
        return { page: document.documentElement.scrollWidth > innerWidth, past: past.slice(0, 2).map((e) => e.outerHTML.slice(0, 90)) };
      });
      if (wide.page) bad(`${stop}: the page scrolls sideways`);
      wide.past.forEach((p) => bad(`${stop}: past the edge of the phone: ${p}`));
    }
  }
  if (role === 'manager') {
    const label = await page.$eval('[data-next]', (b) => b.textContent);
    if (!label.includes(says('the team member’s phone'))) bad(`after the manager's stops the button says "${label}"`);
    await page.evaluate(() => document.querySelector('[data-next]').click()); await wait(200);
    if (!await page.$eval('[name=phone-role][value=rep]', (r) => r.checked)) bad('Next does not go to the team member');
  }
  const tried = await page.$eval('[data-count]', (e) => e.textContent);
  console.log(name, tried);
}
try { await Promise.all(['rep', 'manager'].flatMap((r) => [walk(r, 1440, 900), walk(r, 1024, 800, { still: true }), walk(r, 768, 1000), walk(r, 375, 700, { touch: true }), walk(r, 1150, 800, { still: true, keys: true })])); } finally { await browser.close(); }
console.log(problems.length ? [...new Set(problems)].join('\n') : 'no problems');
process.exit(problems.length ? 1 : 0);
