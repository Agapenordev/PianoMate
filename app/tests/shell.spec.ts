import { test, expect } from '@playwright/test';
import { open, sent } from './harness';

for (const theme of ['dark', 'light'] as const) {
  test.describe(theme, () => {
    test.use({ colorScheme: theme });
    for (const fixture of ['onboarding', 'today', 'road', 'stage', 'practice', 'library', 'setup']) {
      test(`${fixture} looks right`, async ({ page }) => {
        await open(page, fixture);
        await page.evaluate(() => document.fonts.ready);
        await expect(page).toHaveScreenshot(`${fixture}-${theme}.png`, { fullPage: true });
      });
    }
  });
}

test('stage row opens its stage', async ({ page }) => {
  await open(page, 'road');
  await page.getByRole('button', { name: 'Reading the Grand Staff' }).click();
  expect(await sent(page)).toContainEqual({ type: 'openStage', index: 1 });
});

test('today start sends next', async ({ page }) => {
  await open(page, 'today');
  await page.getByRole('button', { name: 'Start' }).click();
  expect(await sent(page)).toContainEqual({ type: 'next' });
});

test('theme chips send setTheme', async ({ page }) => {
  await open(page, 'setup');
  await page.getByRole('button', { name: 'Light' }).click();
  expect(await sent(page)).toContainEqual({ type: 'setTheme', mode: 1 });
});
