import { test, expect } from '@playwright/test';
import { open, sent } from './harness';

test('enter sends next', async ({ page }) => {
  await open(page, 'today');
  await page.keyboard.press('Enter');
  expect(await sent(page)).toContainEqual({ type: 'next' });
});

test('a plays middle C and releases it', async ({ page }) => {
  await open(page, 'lesson-play');
  await page.keyboard.down('a');
  await page.keyboard.up('a');
  expect(await sent(page)).toEqual(expect.arrayContaining([{ type: 'typed', text: 'a', down: true }, { type: 'typed', text: 'a', down: false }]));
});

test('blur releases held keys', async ({ page }) => {
  await open(page, 'lesson-play');
  await page.keyboard.down('s');
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  expect(await sent(page)).toContainEqual({ type: 'typed', text: 's', down: false });
});

test('dark theme follows the view', async ({ page }) => {
  await open(page, 'today');
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('dark');
});
