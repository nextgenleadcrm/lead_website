// Takes the phone pictures of the site: the browser preview of the real mobile app (../lead_mobileapp) against the demo API.
// Make the preview first (about a minute), into any folder outside the repository, then give that folder:
//   cd ../lead_mobileapp; $env:EXPO_PUBLIC_API_BASE_URL='http://localhost:8292'; npx expo export --platform web --output-dir <folder>
//   npm run shots:mobile -- <folder>
//   npm run shots:mobile -- <folder> --hi    the same with the app in Hindi, into shots/hi
import http from 'node:http';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { CHROME, startApi } from './demo-api.mjs';

const dir = process.argv[2], hindi = process.argv.includes('--hi');
if (!dir) throw new Error('Give the folder of the exported preview');
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), `../src/assets/shots${hindi ? '/hi' : ''}`);
const API = 8298, WEB = 8292;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.json': 'application/json' };

// One address for the app and the API, so the browser asks no cross-site questions
const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://x');
  if (pathname.startsWith('/crmservice')) {
    const upstream = http.request({ port: API, method: req.method, path: req.url, headers: req.headers }, (a) => { res.writeHead(a.statusCode, a.headers); a.pipe(res); });
    upstream.on('error', () => res.writeHead(502).end());
    req.pipe(upstream);
    return;
  }
  const file = path.join(dir, decodeURIComponent(pathname));
  const send = async (f) => {
    let body = await readFile(f);
    // In a browser the app talks to its dev proxy (8099), which leads to the developer's own crmservice. Send it here instead.
    if (f.endsWith('.js')) body = body.toString('utf8').replaceAll('http://localhost:8099', `http://localhost:${WEB}`);
    res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }).end(body);
  };
  await send(file).catch(() => send(`${file}.html`)).catch(() => send(path.join(dir, 'index.html'))).catch(() => res.writeHead(404).end());
}).listen(WEB);

const SHOTS = {
  rep: [['app-inbox', '/'], ['app-lead', '/lead/l-ravi'], ['app-tasks', '/tasks'], ['app-visits', '/visits']],
  manager: [['app-queue', '/queue'], ['app-kpis', '/kpis'], ['app-team', '/team']],
};
const api = await startApi(API);
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  await mkdir(out, { recursive: true });
  await Promise.all(Object.entries(SHOTS).map(async ([role, shots]) => {
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    await page.setViewport({ width: 392, height: 812, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
    // Nothing but this script's own server may be asked: never a dev stack or a live one
    await page.setRequestInterception(true);
    page.on('request', (r) => (/^(http:\/\/localhost:8292\/|data:|blob:)/.test(r.url()) ? r.continue() : (console.log('blocked', r.url()), r.abort())));
    page.on('pageerror', (e) => console.log(role, 'page error:', String(e).slice(0, 160)));
    await page.evaluateOnNewDocument((l) => { localStorage.setItem('leaddesk.lang', l); }, hindi ? 'hi' : 'en');
    await page.goto(`http://localhost:${WEB}/`, { waitUntil: 'load' });
    await wait(2500);
    const fields = await page.$$('input');
    if (fields.length >= 2) {
      await fields[0].click({ clickCount: 3 });
      await fields[0].type(`${role}@demo.test`);
      await fields[1].click();
      await fields[1].type('demo-password');
      await page.keyboard.press('Enter');
      await wait(2500);
    } else console.log(role, 'no sign-in form:', (await page.evaluate(() => document.body.innerText)).slice(0, 200));
    for (const [name, url] of shots) {
      // The preview keeps its sign-in only in memory, so move inside the app instead of loading the address
      await page.evaluate((to) => { history.pushState(null, '', to); dispatchEvent(new PopStateEvent('popstate', { state: null })); }, url);
      await wait(2600);
      await page.screenshot({ path: path.join(out, `${name}.png`) });
      console.log('saved', name, new URL(page.url()).pathname, (await page.evaluate(() => document.body.innerText)).slice(0, 60).replaceAll('\n', ' | '));
    }
  }));
} finally {
  await browser.close();
  api.kill();
  server.close();
}
process.exit(0);
