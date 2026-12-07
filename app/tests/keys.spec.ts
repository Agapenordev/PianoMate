import { test, expect } from '@playwright/test';
import { open, sent } from './harness';

test('escape sends home', async ({ page }) => {
  await open(page, 'lesson-play');
  await page.keyboard.press('Escape');
  expect(await sent(page)).toContainEqual({ type: 'home' });
});
