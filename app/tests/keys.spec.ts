import { test, expect } from '@playwright/test';
import { open, sent } from './harness';

test('escape sends home', async ({ page }) => {
  await open(page, 'lesson-play');
  await page.keyboard.press('Escape');
  expect(await sent(page)).toContainEqual({ type: 'home' });
});

test('enter and space press the focused button', async ({ page }) => {
  await open(page, 'onboarding');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  const cmds = await sent(page);
  expect(cmds).toContainEqual({ type: 'pickGoal', index: 0 });
  expect(cmds).toContainEqual({ type: 'pickGoal', index: 1 });
  expect(cmds).not.toContainEqual({ type: 'next' });
});

test('enter still continues when no button has focus', async ({ page }) => {
  await open(page, 'lesson-explain');
  await page.keyboard.press('Enter');
  expect(await sent(page)).toContainEqual({ type: 'next' });
});

test('enter continues after a mouse click on another button', async ({ page }) => {
  await open(page, 'lesson-play');
  await page.getByRole('button', { name: 'Listen' }).click();
  await page.keyboard.press('Enter');
  const cmds = await sent(page);
  expect(cmds).toContainEqual({ type: 'listen' });
  expect(cmds.filter((c: any) => c.type === 'listen')).toHaveLength(1);
  expect(cmds).toContainEqual({ type: 'next' });
});
