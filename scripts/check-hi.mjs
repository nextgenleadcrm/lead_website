// Opens every page of the site in Hindi in Chrome and says what is wrong: English left over (also in what the demos write), text that is
// cut or runs out of its button, a page that scrolls sideways, a broken link, an error on the page. Needs npm run dev.
//   npm run check:hi               npm run check:hi -- <folder>   (with pictures)
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { CHROME } from './demo-api.mjs';

const base = 'http://localhost:8124', dir = process.argv[2], bad = new Set();
const PAGES = ['', 'how-it-works', 'product', 'businesses', 'ai-assistant', 'mobile-app', 'security', 'demo', 'privacy', 'terms'];
const SIZES = [[1440, 900], [1200, 865], [1090, 800], [375, 812]];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
if (dir) await mkdir(dir, { recursive: true });

/** Runs in the page: every text and label that is still English */
const leftovers = () => {
  const FINE = /Lead Desk|WhatsApp Business Platform|WhatsApp|Meta Platforms, Inc\.|Meta|Google Tag Manager|Google Analytics|Google|Cloudflare Web Analytics|JavaScript|Android|iPhone|iOS|Apple|Expo|Exotel|Excel|CSV|STOP|KPIs|SLA|IVR|BHK|\bAC\b|\bAI\b|\bIT\b|\bIST\b|LD-2041|Knowva Systems|\S+@\S+|\b[ap]m\b/g;
  const out = [], look = (text, where) => { const m = text.replace(FINE, '').match(/[A-Za-z]{2,}/g); if (m) out.push(`${where}: ${text.trim().slice(0, 70)}`); };
  const english = (el) => { const l = el.closest('[lang]')?.lang ?? ''; return !l.startsWith('hi'); }; // marked as another language on purpose
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) if (n.data.trim() && !n.parentElement.closest('script, style, noscript') && !english(n.parentElement)) look(n.data, n.parentElement.tagName);
  for (const el of document.querySelectorAll('[aria-label], [alt], [placeholder], title, meta[name=description]')) if (!english(el)) for (const a of ['aria-label', 'alt', 'placeholder', 'content']) if (el.getAttribute(a)) look(el.getAttribute(a), a);
  look(document.title, 'title');
  return out;
};
/** Runs in the page: text that does not fit where it stands */
const squeezed = () => {
  const out = [];
  for (const el of document.querySelectorAll('.btn, .panel a, .court button, .court legend + label, .tabs button, .things b, summary, label span, .doors p, td, th')) {
    const r = el.getBoundingClientRect();
    if (r.width && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).display !== 'inline' && !el.closest('.ph')) out.push(`too wide: ${el.textContent.trim().slice(0, 40)} (${el.scrollWidth} in ${el.clientWidth})`);
  }
  for (const s of document.querySelectorAll('.scene text')) { // a sign: the words must stay on the plate that is drawn just before them
    const plate = s.previousElementSibling;
    if (plate?.tagName === 'rect' && s.getAttribute('text-anchor') === 'middle' && s.getBBox().width > plate.getBBox().width - 6) out.push(`sign: ${s.textContent} (${Math.round(s.getBBox().width)} on ${Math.round(plate.getBBox().width)})`);
  }
  return out;
};

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const jobs = SIZES.flatMap(([w, h]) => PAGES.map((p) => [w, h, p]));
async function check([w, h, name]) {
  const at = `${w} /hi/${name}`, say = (x) => bad.add(`${at}: ${x}`);
  const context = await browser.createBrowserContext(), page = await context.newPage();
  await page.setViewport({ width: w, height: h, hasTouch: w < 500 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.setRequestInterception(true); // no visit counters
  page.on('request', (r) => (/localhost|^data:|^blob:/.test(r.url()) ? r.continue() : r.abort()));
  page.on('pageerror', (e) => say(`error: ${String(e).slice(0, 160)}`));
  const res = await page.goto(`${base}/hi/${name}`, { waitUntil: 'load' });
  if (!res.ok()) say(`answers ${res.status()}`);
  await page.evaluate(() => document.fonts.ready); await wait(500);
  const scan = async (when) => { for (const x of await page.evaluate(leftovers)) say(`English ${when} in ${x}`); };
  await scan('at the start');
  for (const x of await page.evaluate(squeezed)) say(x);
  if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) say('scrolls sideways');
  const into = await page.evaluate(() => {
    const h = document.querySelector('h1'); if (!h) return 0; const r = document.createRange(); r.selectNodeContents(h);
    const lines = [...r.getClientRects()], art = [...document.querySelectorAll('main svg')].map((s) => s.getBoundingClientRect()).filter((b) => b.width > 300);
    return Math.round(Math.max(0, ...art.flatMap((b) => lines.filter((l) => l.bottom > b.top && l.top < b.bottom && l.left < b.left).map((l) => l.right - b.left))));
  });
  if (into > 2) say(`the headline runs ${into} px into the drawing`);
  if (!(await page.evaluate(() => [...document.querySelectorAll('a[href^="/"]')].every((a) => a.lang === 'en' || a.getAttribute('href').startsWith('/hi'))))) say('a link leaves the Hindi pages');
  if (dir && w !== 1090) await page.screenshot({ path: path.join(dir, `${name || 'home'}-${w}.png`), fullPage: true });

  // What the demos write by themselves
  if (name === '' && w !== 1090) {
    for (const b of ['shop', 'clinic', 'institute', 'property', 'service']) { await page.evaluate((v) => { const r = document.querySelector(`[name=business][value=${v}]`); r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }, b); await scan(`for ${b}`); for (const x of await page.evaluate(squeezed)) say(`${b}, ${x}`); }
    await page.evaluate(() => { document.getElementById('silent').click(); document.querySelector('[data-send="0"]').click(); });
    for (let i = 0; i < 8; i++) { await wait(420); await scan('on the live floor'); }
    await page.evaluate(() => { for (const g of document.querySelectorAll('[data-rep]')) g.dispatchEvent(new MouseEvent('click', { bubbles: true })); document.querySelector('[data-send="1"]').click(); });
    await wait(300); await scan('with everyone on a break');
    for (const v of [0, 200, 252, 400, 700, 950]) { await page.evaluate((x) => { const i = document.getElementById('minutes'); i.value = x; i.dispatchEvent(new Event('input')); }, v); await scan('in the corridor'); }
  }
  if (name === 'how-it-works') for (const pick of ['break', 'off', 'online']) { await page.evaluate((v) => { document.querySelectorAll(`#board input[value=${v}]`).forEach((r) => r.click()); document.querySelector('[name=known]').click(); }, pick); await scan(`with everyone ${pick}`); }
  if (name === 'demo') {
    await page.evaluate(() => { document.querySelectorAll('#demo [required]').forEach((i) => { i.value = 'रवि'; }); addEventListener('click', (e) => { if (e.target.closest?.('a[href^=mailto]')) e.preventDefault(); }); document.getElementById('demo').requestSubmit(); });
    await wait(200); await scan('after the form');
    const text = await page.$eval('#details-text', (t) => t.value);
    if (!text || /[A-Za-z]{2,}/.test(text.replace(/Lead Desk|WhatsApp/g, ''))) say(`English in the email: ${text.slice(0, 80)}`);
  }
  // The switch leads to the same page and back
  if (w === 1440) {
    const [en, hi] = await page.evaluate(() => [document.querySelector('.swap').getAttribute('href'), document.querySelector('link[hreflang="hi-IN"]').href]);
    if (en.replace(/\/$/, '') !== (name ? `/${name}` : '')) say(`the switch leads to ${en}`);
    if (new URL(hi).pathname.replace(/\/$/, '') !== `/hi${name && '/'}${name}`) say(`hreflang is ${hi}`);
  }
  await context.close();
}
try { await Promise.all([1, 2, 3, 4, 5, 6].map(async () => { while (jobs.length) { const j = jobs.shift(); await check(j).catch((e) => bad.add(`${j.join(' ')}: ${String(e).slice(0, 200)}`)); } })); } finally { await browser.close(); }
console.log(bad.size ? [...bad].join('\n') : 'no problems');
process.exit(bad.size ? 1 : 0);
