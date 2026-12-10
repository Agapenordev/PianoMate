import { test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { open } from './harness';

// README images: `README_SHOTS=1 npx playwright test readme` writes them to docs/screenshots.
test.skip(!process.env.README_SHOTS, 'only on request');
test.use({ colorScheme: 'dark', viewport: { width: 1440, height: 900 } });
const out = (name: string) => `../docs/screenshots/${name}.png`;

for (const [fixture, name, overrides] of [
  ['lesson-play', 'lesson', {}],
  ['today', 'today', {}],
  ['road', 'course', {}],
  ['lesson-explain', 'explain', {}],
  ['practice', 'practice', {}],
] as const) {
  test(name, async ({ page }) => {
    await open(page, fixture, overrides);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await page.screenshot({ path: out(name) });
  });
}

test('banner', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 400 });
  const font = (f: string) => `data:font/ttf;base64,${readFileSync(new URL(`../src/fonts/${f}`, import.meta.url)).toString('base64')}`;
  const logo = readFileSync(new URL('../src/logo.svg', import.meta.url), 'utf8').replace('width="512" height="512"', 'width="168" height="168"');
  await page.setContent(`
    <style>
      @font-face { font-family: BannerSerif; src: url(${font('InstrumentSerif-Regular.ttf')}); }
      @font-face { font-family: BannerSans; src: url(${font('Figtree-Regular.ttf')}); }
      body { margin: 0; height: 400px; display: flex; align-items: center; justify-content: center; gap: 48px;
             background: radial-gradient(ellipse at 30% 40%, #1d1d21 0%, #111113 70%); color: #ededee; }
      h1 { margin: 0; font: 400 112px/1 BannerSerif; letter-spacing: -1px; }
      p { margin: 14px 0 0; font: 400 24px/1.4 BannerSans; color: #a1a1a8; }
      b { color: #f2b24c; font-weight: 400; }
    </style>
    ${logo}
    <div><h1>PianoMate</h1><p>Learn piano from your first key to real pieces.<br><b>Every note checked</b> as you play.</p></div>`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path: out('banner') });
});
