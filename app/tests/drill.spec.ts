import { test, expect } from '@playwright/test';
import { open, sent } from './harness';

for (const theme of ['dark', 'light'] as const) {
  test.describe(theme, () => {
    test.use({ colorScheme: theme });
    for (const fixture of ['drill-reading', 'drill-ear']) {
      test(`${fixture} looks right`, async ({ page }) => {
        await open(page, fixture);
        await page.evaluate(() => document.fonts.ready);
        await expect(page).toHaveScreenshot(`${fixture}-${theme}.png`);
      });
    }
    test('round results look right', async ({ page }) => {
      await open(page, 'drill-reading', { drill: { title: 'Note reading', level: 'Middle C landmarks', count: 20, total: 20, correct: 18, prompt: '', feedback: '', feedbackGood: true, finished: true, score: '18 / 20', detail: 'right first time · 1.4 s average per note', advice: 'Solid. Another round makes the slow notes quicker.' } });
      await page.evaluate(() => document.fonts.ready);
      await expect(page).toHaveScreenshot(`results-${theme}.png`);
    });
  });
}

test('ear replay button', async ({ page }) => {
  await open(page, 'drill-ear');
  await page.getByRole('button', { name: 'Play the interval again' }).click();
  expect(await sent(page)).toContainEqual({ type: 'replay' });
});

test('on-screen key press and release', async ({ page }) => {
  await open(page, 'drill-reading', { showPiano: true });
  const k = page.locator('[data-note="60"]');
  await k.dispatchEvent('pointerdown');
  await k.dispatchEvent('pointerup');
  expect(await sent(page)).toEqual(expect.arrayContaining([{ type: 'note', note: 60, down: true }, { type: 'note', note: 60, down: false }]));
});

test('another round starts the same drill', async ({ page }) => {
  await open(page, 'drill-ear', { drill: { title: 'Ear training', level: '2nds and 3rds', count: 10, total: 10, correct: 9, prompt: '', feedback: '', feedbackGood: true, finished: true, score: '9 / 10', detail: 'named right first time', advice: '' } });
  await page.getByRole('button', { name: 'Another round' }).click();
  expect(await sent(page)).toContainEqual({ type: 'startEar' });
});
