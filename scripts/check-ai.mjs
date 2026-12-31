// Goes through the playground of /ai-assistant in Chrome as a visitor would: sends every message from the phone, takes the pages away, changes the
// time of day and the language, and opens the full screen. Needs npm run dev. node scripts/check-ai.mjs [folder for pictures]
import puppeteer from 'puppeteer-core';
import { CHROME } from './demo-api.mjs';
import { HI_LIVE } from '../src/i18n/hi-live.ts';
// --hi: the same on the Hindi page
const args = process.argv.slice(2).filter((a) => a !== '--hi'), hindi = process.argv.includes('--hi');
const says = (text, n = {}) => (hindi ? HI_LIVE[text] : text).replace(/\{(\w+)\}/g, (_, k) => n[k]);
const out = args[0], url = `http://localhost:8124${hindi ? '/hi' : ''}/ai-assistant`, wait = (ms) => new Promise((r) => setTimeout(r, ms)), problems = [];
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 30000 });
const WANT = ['self', 'person', 'alarm', 'person', 'self', 'self', 'self', 'person'];
async function visit(width, height, { touch = false, still = false } = {}) {
  const name = `${width}x${height}`, page = await (await browser.createBrowserContext()).newPage(), bad = (t) => problems.push(`${name}: ${t}`), pause = still ? 60 : 1150;
  page.on('pageerror', (e) => bad(`page error ${e}`));
  await page.setViewport({ width, height, isMobile: touch, hasTouch: touch });
  if (still) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(url, { waitUntil: 'load' }); await page.waitForSelector('#assistant.on');
  const shot = (n) => (out ? page.screenshot({ path: `${out}/ai-${width}-${n}.png` }) : null);
  const see = () => page.evaluate(() => ({ door: document.querySelector('[data-door].lit')?.dataset.door ?? null, h: document.querySelector('[data-h]').textContent, msgs: [...document.querySelectorAll('[data-thread] .msg')].map((m) => m.textContent), first: document.querySelector('[data-desk] li').className, chip: document.querySelector('.mine .chip')?.textContent, swap: document.querySelector('[data-swap]').hidden ? null : document.querySelector('[data-swap]').textContent }));
  const press = async (sel) => {
    const at = await page.evaluate((q) => { const el = document.querySelector(q), b = el.getBoundingClientRect(), y = b.y + b.height / 2, x = b.x + b.width / 2, top = document.elementFromPoint(x, y); return { x, y, ok: el.contains(top), over: top?.className }; }, sel);
    if (!at.ok) return bad(`${sel} is covered by ${at.over}`);
    if (touch) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y);
  };
  const same = (what, is, want) => { if (JSON.stringify(is) !== JSON.stringify(want)) bad(`${what}: ${JSON.stringify(is)}, not ${JSON.stringify(want)}`); };

  await page.evaluate(() => document.querySelector('a[href="#try"]').click()); await wait(still ? 300 : 1500);
  same('nothing asked on arrival', (await see()).door, null);
  await shot('start');
  await page.evaluate((w) => { document.documentElement.style.scrollBehavior = 'auto'; if (w <= 1130) document.querySelector('.patient').scrollIntoView({ block: w > 760 ? 'center' : 'start' }); }, width);
  if (width <= 1130) await wait(100);
  for (const [i, want] of WANT.entries()) {
    await press('[data-send]'); await wait(pause);
    const s = await see(); same(`message ${i + 1}`, s.door, want);
    if (want === 'alarm') same('the emergency is first in the queue', s.first, 'mine');
    if ([0, 2].includes(i)) await shot(`message-${i + 1}`);
    const box = await page.evaluate(() => { const g = (q) => document.querySelector(q).getBoundingClientRect(), t = document.querySelector('[data-thread]'); return { page: document.documentElement.scrollWidth > innerWidth, said: g('.said').bottom - g('.desk').top, ends: document.querySelector('.ends').scrollHeight - document.querySelector('.ends').clientHeight, wide: t.scrollWidth > t.clientWidth + 1 }; });
    if (box.page) bad('the page scrolls sideways'); if (box.wide) bad(`message ${i + 1} is wider than the phone`);
    if (width > 1130 && box.said > 0) bad(`message ${i + 1}: the text runs ${Math.round(box.said)} px into the clinic's screen`);
  }
  same('all asked', await page.$eval('[data-count]', (e) => e.textContent), says('All {n} asked', { n: 8 }));
  const click = (q) => page.evaluate((x) => document.querySelector(x).click(), q);
  await click('[data-ask=fee]'); await wait(pause); same('the button', (await see()).swap, says('Take the {page} away', { page: says('Fee list').toLowerCase() }));
  await click('[data-swap]'); await wait(pause); let s = await see(); same('without the fee list', [s.door, s.chip], ['person', says('AI handed over')]); await shot('no-page');
  await click('[name=ai-lang][value=hi]'); await wait(pause); s = await see(); if (!/टीम/.test(s.msgs.at(-1))) bad('no Hindi handover text');
  await click('[data-swap]'); await wait(pause); s = await see(); same('the fee list is back', s.door, 'self'); if (!/₹600/.test(s.msgs.at(-1))) bad('no fee in the Hindi answer');
  await click('[name=ai-shift][value=day]'); await wait(pause); s = await see(); same('Asha is in', [s.door, s.msgs.length, s.swap], ['person', 1, says('Back to the night')]); await shot('day');
  await click('[data-swap]'); await wait(pause); same('back to the night', await page.$eval('[name=ai-shift][value=night]', (r) => r.checked), true);
  await click('[data-full]'); await wait(500); same('full screen', await page.evaluate(() => { const b = document.querySelector('#assistant').getBoundingClientRect(); return [b.width, b.height, document.querySelectorAll('[inert]').length > 0]; }), [width, height, true]); await shot('full');
  await click('[data-full]'); await wait(400); same('full screen is left', await page.evaluate(() => [document.querySelector('#assistant').classList.contains('full'), document.querySelectorAll('[inert]').length]), [false, 0]);
  await click('[data-afresh]'); await wait(200); same('start again', await page.$eval('[data-count]', (e) => e.textContent), says('{n} of {all} asked', { n: 0, all: 8 }));
}
// Each step waits for the page's own scroll event, not for a fixed time
async function scrolling() {
  const page = await (await browser.createBrowserContext()).newPage(); await page.setViewport({ width: 1440, height: 900 });
  await page.goto(url, { waitUntil: 'load' }); await page.waitForSelector('#assistant.on');
  const seen = [];
  for (let i = 0; i < 16; i++) { await page.evaluate(() => new Promise((r) => { addEventListener('scroll', () => setTimeout(r), { once: true }); setTimeout(r, 2000); scrollBy({ top: 125, behavior: 'instant' }); })); const id = await page.$eval('[aria-current=step]', (b) => b.dataset.ask); if (seen.at(-1) !== id) seen.push(id); }
  if (seen[0] !== 'fee' || seen.length < 5) problems.push(`scrolling: ${seen}`);
  const count = await page.$eval('[data-count]', (e) => e.textContent); if (count !== says('{n} of {all} asked', { n: 0, all: 8 })) problems.push(`scrolling counts as asking: ${count}`);
}
try {
  const done = await Promise.allSettled([visit(1440, 900), visit(1200, 865), visit(1280, 720, { still: true }), visit(1131, 800, { still: true }), visit(1024, 768, { still: true }), visit(768, 1024), visit(375, 700, { touch: true }), scrolling()]);
  done.filter((r) => r.reason).forEach((r) => problems.push(r.reason.message));
} finally { await browser.close(); }
console.log(problems.length ? [...new Set(problems)].join('\n') : 'no problems');
process.exit(problems.length ? 1 : 0);
