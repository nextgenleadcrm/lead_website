// Scrolls the corridor on the home page in Chrome, in English and Hindi: scrolling down moves the message desk by desk,
// scrolling up does nothing, and dragging the slider ends the scrolling. Needs npm run dev. node scripts/check-corridor.mjs
import puppeteer from 'puppeteer-core';
import { CHROME } from './demo-api.mjs';
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), problems = [];
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
async function run(path) {
  const page = await (await browser.createBrowserContext()).newPage(), bad = (t) => problems.push(`${path}: ${t}`);
  page.on('pageerror', (e) => bad(`page error ${e}`));
  await page.setViewport({ width: 1242, height: 859 });
  await page.goto(`http://localhost:8124${path}`, { waitUntil: 'load' }); await page.waitForSelector('#minutes');
  const at = () => page.evaluate(() => +document.getElementById('minutes').value);
  const state = () => page.evaluate(() => document.getElementById('state').textContent);
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, document.getElementById('corridor').getBoundingClientRect().top + scrollY - 260); });
  await wait(400);
  const start = await at(); if (start !== 252) bad(`starts at ${start}, not 252`);
  const seen = [];
  for (let i = 0; i < 40; i++) { await page.evaluate(() => scrollBy(0, 40)); await wait(60); const v = await at(); if (seen.at(-1) !== v) seen.push(v); }
  if (JSON.stringify(seen) !== '[300,600,900]') bad(`scrolling down gave ${seen}, not [300,600,900]`);
  const up = await at(); await page.evaluate(() => scrollBy(0, -400)); await wait(200); if (await at() !== up) bad('scrolling up moved the message');
  // A drag ends the scrolling: scroll back into place and move the slider by hand first
  await page.evaluate(() => { const i = document.getElementById('minutes'); i.value = '480'; i.dispatchEvent(new Event('input')); });
  await page.evaluate(() => scrollTo(0, document.getElementById('corridor').getBoundingClientRect().top + scrollY - 260)); await wait(300);
  await page.evaluate(() => scrollBy(0, 40)); await wait(120);
  if (await at() !== 480) bad('scrolling went on after the slider was moved by hand');
  if (!(await state()).length) bad('the note is empty');
}
try { await run('/'); await run('/hi/'); } finally { await browser.close(); }
console.log(problems.length ? [...new Set(problems)].join('\n') : 'no problems');
process.exit(problems.length ? 1 : 0);
