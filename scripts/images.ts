// Draws the pictures shown when a link is shared, and the icons, from src/assets/face.jpg and the
// text of the site: pnpm images
import { readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { person, talk } from '../src/content/site.ts';

const font = async (name: string, file: string) =>
  `@font-face { font-family: '${name}'; src: url(data:font/woff2;base64,${(await readFile(`src/assets/${file}`)).toString('base64')}); font-weight: 100 900; }`;
const fonts =
  (await font('Figtree', 'figtree.woff2')) + (await font('Funnel Display', 'funnel-display.woff2'));
const face = `<img src="data:image/jpeg;base64,${(await readFile('src/assets/face.jpg')).toString('base64')}">`;
const browser = await chromium.launch(process.env.CI ? {} : { channel: 'chrome' });

async function shoot(path: string, width: number, height: number, body: string, css: string) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(`<style>
    ${fonts}
    body { margin: 0; height: 100vh; box-sizing: border-box; background: #fcfbf9; color: #141518; font-family: Figtree; }
    ${css}</style>${body}`);
  await page.evaluate(() => document.fonts.ready);
  await page.locator('img').evaluate((i: HTMLImageElement) => i.decode());
  await page.screenshot({ path, omitBackground: true });
}
const card = `
  body { padding: 72px 80px; display: flex; flex-direction: column; justify-content: space-between; }
  h1 { margin: 0; font-family: 'Funnel Display'; font-weight: 700; letter-spacing: -.025em; line-height: .98; text-wrap: balance; }
  p { margin: 0; max-width: 760px; font-size: 36px; line-height: 1.4; color: #666a72; letter-spacing: -.01em; }
  span { white-space: nowrap; }
  b { color: #0a6cc4; font-weight: 600; }
  div { display: flex; justify-content: space-between; align-items: flex-end; }
  img { width: 184px; border-radius: 50%; }`;

await Promise.all([
  shoot(
    'public/og.png',
    1200,
    630,
    `<h1>${person.name}</h1><div><p>${person.card}</p>${face}</div>`,
    `${card} h1 { font-size: 162px; margin-left: -8px; white-space: nowrap; }`,
  ),
  shoot(
    'public/og-fosdem.png',
    1200,
    630,
    `<h1>${talk.title.replace('real-time', '<span>$&</span>')}</h1><div><p><b>${talk.event}</b>, ${talk.city}, ${talk.date}<br>${person.name}</p>${face}</div>`,
    `${card} h1 { font-size: 76px; font-weight: 600; letter-spacing: -.015em; line-height: 1.08; }`,
  ),
  shoot('public/apple-touch-icon.png', 180, 180, face, 'img { display: block; width: 180px; }'),
  shoot(
    'public/favicon.png',
    96,
    96,
    face,
    // A tab is tiny, so it is a little closer.
    'body { background: none; } img { display: block; width: 96px; border-radius: 50%; object-view-box: inset(28px 50px 68px 46px); }',
  ),
]);
await browser.close();
