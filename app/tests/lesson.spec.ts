import { test, expect } from '@playwright/test';
import { open, sent, emit } from './harness';

for (const theme of ['dark', 'light'] as const) {
  test.describe(theme, () => {
    test.use({ colorScheme: theme });
    for (const fixture of ['lesson-explain', 'lesson-quiz', 'lesson-play', 'complete', 'calibrate']) {
      test(`${fixture} looks right`, async ({ page }) => {
        await open(page, fixture);
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(400); // the step fade-in
        await expect(page).toHaveScreenshot(`${fixture}-${theme}.png`);
      });
    }
  });
}

test('quiz answer by click and by number', async ({ page }) => {
  await open(page, 'lesson-quiz');
  await page.locator('[data-choice]').first().click();
  await page.keyboard.press('2');
  expect(await sent(page)).toEqual(expect.arrayContaining([{ type: 'choose', index: 0 }, { type: 'typed', text: '2', down: true }]));
});

test('play step shows sheet and hand panel', async ({ page }) => {
  await open(page, 'lesson-play');
  await expect(page.getByText('Hand position')).toBeVisible();
  await expect(page.locator('svg text[font-family=Bravura]').first()).toBeVisible();
});

test('playhead follows live', async ({ page }) => {
  await open(page, 'lesson-play');
  await emit(page, 'live', { playhead: 12 });
  await expect(page.locator('[data-playhead]')).toBeVisible();
});
