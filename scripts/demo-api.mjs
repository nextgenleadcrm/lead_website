// The demo API behind the product pictures: a copy of the test API (.claude/skills/testui/stub-crm.mjs) with the words of a
// home store instead of "Product A" and "Queued 04", and with the mobile app's sign-in. It runs on its own port and holds no real data.
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

export async function up(url) {
  for (let i = 0; i < 80; i++) {
    try { await fetch(url); return; } catch { await new Promise((r) => setTimeout(r, 250)); }
  }
  throw new Error(`${url} did not start`);
}

const NAMES = ['Kavita Menon', 'Rakesh Yadav', 'Sunita Pawar', 'Imran Qazi', 'Leela Thomas', 'Harish Gowda', 'Pooja Bansal', 'Deepak Rane', 'Nazia Khan'];
const ASKS = ['Is the oak table in stock?', 'What is the price with delivery?', 'Mujhe kal delivery chahiye', 'Do you take old furniture in exchange?',
  'I want to change my order', 'Where is your store?', 'Can I pay in instalments?', 'दुकान कब तक खुली है?', 'One chair arrived broken'];

// [the test API's words, the store's words]. The booking calendar keeps the test API's clinic and its doctors.
const SWAPS = [
  ["name: `Queued ${String(i + 4).padStart(2, '0')}`", `name: ${JSON.stringify(NAMES)}[i]`],
  ['msg: `Hello ${i + 4}`', `msg: ${JSON.stringify(ASKS)}[i]`],
  ['Array.from({ length: 30 }', 'Array.from({ length: 9 }'],
  ['i === 29 ? null', 'false ? null'],
  ['(20 + i * 7) * MIN', '(9 + i * 3) * MIN'],
  ["'Product A'", "'Sofas'"],
  ["'Product B'", "'Beds'"],
  ["'Product C'", "'Wardrobes'"],
  ['Product A ka price kya hai?', '3 सीटर सोफ़ा का दाम क्या है?'],
  ['price for Product A?', 'Can you deliver the grey sofa by Friday?'],
  ['Which product? → Product A', 'Which product? → Sofas'],
  ['Product C details please', 'Do you make wardrobes to size?'],
  ['Can you send the quote for Product B?', 'Can you send the price of the teak bed?'],
  ['ok send quote', 'Yes, please send the price'],
  ['Hi, need Product C', 'Hi, I need a wardrobe'],
  ["label: 'Front desk', phone: '+91 92314 21476'", "label: 'Sales', phone: '+91 92314 21476'"],
  ["label: 'Front desk', phone: '+91 92314 21475'", "label: 'Service', phone: '+91 92314 21475'"],
  ["'Ward line'", "'Phone line'"],
  ['Acme Health', 'Lake Road Home'],
  [' · Product C · ', ' · Wardrobes · '],
  ["'Main branch'", "'Main store'"],
  // A connected number: the site shows a working day
  ['accessValid: false, calling: false, registeredAt: null,', 'accessValid: true, calling: true, registeredAt: iso(now() - 3 * 86400_000),'],
  ['lastCheckOk: false, lastError: EXPIRED_ERROR(),', 'lastCheckOk: true, lastError: null,'],
  // The mobile app signs in by its own address, and gets a refresh token with it
  ["  if (p === '/auth/login' && req.method === 'POST') {", `  if (p === '/auth/mobile/config') return send(res, 200, { minVersion: '1.0.0', storeUrl: null });
  if (p === '/auth/mobile/login') {
    const role = json.identifier.includes('manager') ? 'manager' : 'rep';
    return send(res, 200, { accessToken: 'mock-' + role, refreshToken: 'demo-' + role, expiresAt: iso(now() + 30 * MIN), user: { ...users[role], theme: 'teal' } });
  }
  if (p === '/auth/mobile/refresh') {
    const role = String(json.refreshToken).endsWith('manager') ? 'manager' : 'rep';
    return send(res, 200, { accessToken: 'mock-' + role, refreshToken: 'demo-' + role, expiresAt: iso(now() + 30 * MIN), user: { ...users[role], theme: 'teal' } });
  }
  if (p === '/auth/login' && req.method === 'POST') {`],
];

/** Starts it and gives the process back, to stop at the end */
export async function startApi(port) {
  let stub = await readFile(path.join(root, '.claude/skills/testui/stub-crm.mjs'), 'utf8');
  stub = stub.replaceAll('\r\n', '\n');
  for (const [from, to] of SWAPS) {
    if (!stub.includes(from)) throw new Error(`The test API changed: "${from}" is not in it any more`);
    stub = stub.replaceAll(from, to);
  }
  stub = stub.replace(/^ {2}\{ id: 'a3'.*\n/m, ''); // no "send failed" alert in the pictures
  const dir = await mkdtemp(path.join(tmpdir(), 'leaddesk-shots-'));
  await writeFile(path.join(dir, 'api.mjs'), stub);
  const child = spawn(process.execPath, [path.join(dir, 'api.mjs')], { env: { ...process.env, PORT: String(port), NEW_LEAD_AFTER_MS: '99999999' }, stdio: 'ignore' });
  await up(`http://localhost:${port}`);
  return child;
}
