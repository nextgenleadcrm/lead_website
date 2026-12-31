// Takes the desktop pictures of the site: the real web app (../lead_webapp) against the demo API. Own ports, so a running dev
// stack or test run is not touched. Needs Google Chrome.
//   npm run shots            every picture
//   npm run shots -- inbox   only the ones whose name contains "inbox"
//   npm run shots -- --hi    the same with the app in Hindi, into shots/hi (a name may follow)
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { CHROME, root, startApi, up } from './demo-api.mjs';

const hindi = process.argv.includes('--hi');
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), `../src/assets/shots${hindi ? '/hi' : ''}`);
const API = 8299, WEB = 5290, only = process.argv.slice(2).find((a) => a !== '--hi');
const base = `http://127.0.0.1:${WEB}`;
const day = (n) => new Date(Date.now() + n * 86400_000).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Opens the lead's details and types an order, as a rep would */
async function fillOrder(page) {
  await page.click(`button[aria-label="${hindi ? 'लीड का विवरण' : 'Lead details'}"]`);
  await wait(600);
  for (const [label, text] of (hindi
    ? [['मात्रा', '1'], ['साइज़', '3 सीटर, ग्रे'], ['डिलीवरी पता', '14 लेक रोड, ठाणे पश्चिम']]
    : [['Quantity', '1'], ['Size', '3 seater, grey'], ['Delivery address', '14 Lake Road, Thane West']])) {
    const field = await page.evaluateHandle((l) => [...document.querySelectorAll('label.field')].find((f) => f.textContent.trim().startsWith(l))?.querySelector('input, textarea'), label);
    if (!field.asElement()) throw new Error(`No field "${label}" in the lead's details`);
    await field.asElement().type(text);
  }
}

const SHOTS = [
  ['inbox', '/leads/l-ravi', 'manager'], ['queue', '/queue', 'manager'], ['team', '/team', 'manager'], ['kpis', '/kpis', 'manager'],
  ['order', '/leads/l-ravi', 'manager', fillOrder], ['alerts', '/alerts', 'manager'], ['tasks', '/tasks', 'rep'],
  ['appointments-week', `/appointments?view=week&doctor=d-rohan&date=${day(3)}`, 'manager'],
  ['appointments-month', `/appointments?view=month&date=${day(0)}`, 'manager'],
].filter(([name]) => !only || name.includes(only));

const kids = [];
let browser;
try {
  await mkdir(out, { recursive: true });
  kids.push(await startApi(API));
  kids.push(spawn(process.execPath, [path.join(root, 'lead_webapp/node_modules/vite/bin/vite.js'), '--port', String(WEB), '--strictPort', '--host', '127.0.0.1'],
    { cwd: path.join(root, 'lead_webapp'), env: { ...process.env, CRM_URL: `http://localhost:${API}` }, stdio: 'ignore' }));
  await up(base);
  browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--force-color-profile=srgb'] });
  const take = async ([name, url, role, act]) => {
    const page = await browser.newPage();
    await page.setViewport({ width: 1360, height: 850, deviceScaleFactor: 2 });
    await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
    await page.evaluateOnNewDocument((r, l) => { sessionStorage.setItem('lead.token', `mock-${r}`); localStorage.setItem('leaddesk.lang', l); }, role, hindi ? 'hi' : 'en');
    await page.goto(base + url, { waitUntil: 'load' });
    // Wait for the page's data: a picture taken during a loading skeleton shows empty rows
    await page.waitForNetworkIdle({ idleTime: 700, timeout: 15000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    await wait(1300);
    await page.evaluate(() => { document.documentElement.dataset.theme = 'teal'; }); // the app sets the account's own theme first
    await wait(250);
    await act?.(page);
    await page.screenshot({ path: path.join(out, `${name}.png`) });
    console.log('saved', name);
    await page.close();
  };
  // The first page warms up the dev server; the rest go four at a time
  const rest = [...SHOTS];
  await take(rest.shift());
  await Promise.all([1, 2, 3, 4].map(async () => { while (rest.length) await take(rest.shift()); }));
} finally {
  await browser?.close();
  kids.forEach((k) => k.kill());
}
