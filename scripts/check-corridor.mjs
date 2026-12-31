// Scrolls the corridor on the home page in Chrome, in English and Hindi: the section holds still in view while scrolling
// down moves the message to the end of the line and scrolling up brings it back, and a drag carries on from where it was
// left. A screen too short to hold the section still moves the message. Needs npm run dev. node scripts/check-corridor.mjs
import puppeteer from 'puppeteer-core';
import { CHROME } from './demo-api.mjs';
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), problems = [];
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
async function run(path, width, height, held) {
  const page = await (await browser.createBrowserContext()).newPage(), bad = (t) => problems.push(`${path} ${width}×${height}: ${t}`);
  page.on('pageerror', (e) => bad(`page error ${e}`));
  await page.setViewport({ width, height });
  await page.goto(`http://localhost:8124${path}`, { waitUntil: 'load' }); await page.waitForSelector('#minutes');
  await page.evaluate(() => document.fonts.ready); await wait(400);
  await page.mouse.move(width / 2, height / 2);
  const look = () => page.evaluate(() => {
    const wrap = document.getElementById('corridor').parentElement, box = (s) => wrap.querySelector(s).getBoundingClientRect();
    return { v: +document.getElementById('minutes').value, top: wrap.getBoundingClientRect().top, sticky: getComputedStyle(wrap).position === 'sticky',
      head: box('h2').top, foot: box('.small').bottom, under: document.querySelector('.sign').getBoundingClientRect().bottom };
  });
  const go = async (y) => { await page.evaluate((to) => scrollTo({ top: to, behavior: 'instant' }), y); await wait(150); };
  const wheel = async (dy) => { await page.mouse.wheel({ deltaY: dy }); await wait(500); };
  // Where the section has just become held, or, where it cannot be, where the slider is near the bottom of the window
  const begin = await page.evaluate(() => {
    const wrap = document.getElementById('corridor').parentElement, band = wrap.parentElement;
    if (wrap.style.position !== 'sticky') return document.getElementById('minutes').getBoundingClientRect().top + scrollY - innerHeight * 0.9;
    return band.getBoundingClientRect().top + scrollY + parseFloat(getComputedStyle(band).paddingTop) - parseFloat(wrap.style.top);
  });
  await go(begin);
  const start = await look();
  if (start.sticky !== held) bad(held ? 'the section is not held' : 'the section is held, though it does not fit');
  if (start.v > 4) bad(`starts at ${start.v}, not 0`);
  await wheel(100);
  const first = await look(); if (!(first.v > start.v)) bad('the first scroll did not move the message');
  let last = first;
  for (let i = 0; i < 14; i++) {
    await wheel(80);
    const now = await look();
    if (now.v < last.v) bad('scrolling down moved the message back');
    if (held && now.v < 960) {
      if (Math.abs(now.top - start.top) > 1) bad(`the section moved while held, at ${now.v}`);
      if (now.head < now.under || now.foot > height + 1) bad(`not all of the section is in view, at ${now.v}`);
    }
    last = now;
  }
  if (last.v !== 960) bad(`scrolling down ended at ${last.v}, not 960`);
  await go(begin - 100); if ((await look()).v !== 0) bad('scrolling back up did not bring the message back');
  if (held) {
    await go(begin + height * 0.2);
    // Let go of the slider at 10:00, then scroll on from there
    await page.evaluate(() => { const i = document.getElementById('minutes'); i.value = '600'; for (const e of ['input', 'change']) i.dispatchEvent(new Event(e)); });
    await wait(300);
    const let_go = await look(); if (let_go.v !== 600) bad(`let go at 600, but it is ${let_go.v}`);
    await wheel(60);
    const on = (await look()).v; if (!(on > 600 && on < 760)) bad(`scrolling on after a drag gave ${on}, not a little past 600`);
    await wheel(-200);
    if (!((await look()).v < 600)) bad('scrolling up after a drag did not bring it back');
  }
}
try {
  for (const path of ['/', '/hi/']) {
    await run(path, 1242, 859, true); await run(path, 1280, 600, true); await run(path, 375, 667, true); await run(path, 812, 375, false);
  }
} finally { await browser.close(); }
console.log(problems.length ? [...new Set(problems)].join('\n') : 'no problems');
process.exit(problems.length ? 1 : 0);
