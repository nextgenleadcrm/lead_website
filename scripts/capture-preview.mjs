// The picture that shows when someone shares a link to the site: public/link-preview.png (1200 x 630).
// Run `npm run dev` first, then `npm run shots:preview`.
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { CHROME } from './demo-api.mjs';

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 756, deviceScaleFactor: 2 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto('http://localhost:8124/', { waitUntil: 'networkidle2' });
  await page.addStyleTag({ content: '.live .panel, .hero .actions, .hero .kinds, .sign nav, .sign .btn, .signin { display: none !important }' });
  await page.evaluate(() => document.fonts.ready);
  const shot = await page.screenshot();
  await sharp(shot).resize(1200, 630).png({ palette: true, quality: 90 }).toFile(new URL('../public/link-preview.png', import.meta.url).pathname.replace(/^\/([A-Z]:)/i, '$1'));
  console.log('saved public/link-preview.png');
} finally { await browser.close(); }
