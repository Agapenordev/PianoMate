import { test, expect } from '@playwright/test';
import { open } from './harness';

const calls = (page: any): Promise<string[]> => page.evaluate(() => (window as any).__calls);

test('settings says when the app is up to date', async ({ page }) => {
  await open(page, 'setup');
  await page.getByRole('button', { name: 'Check for updates' }).click();
  await expect(page.getByText('You have the latest version')).toBeVisible();
  await expect(page.getByText('PianoMate 0.1.0')).toBeVisible();
});

test('settings finds an update and installs it', async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).__UPDATE = { rid: 1, currentVersion: '0.1.0', version: '0.2.0', body: 'Six new pieces', rawJson: {} };
  });
  await open(page, 'setup');
  await page.getByRole('button', { name: 'Check for updates' }).click();
  await expect(page.getByText('Version 0.2.0 is ready')).toBeVisible();
  await expect(page.getByText('Six new pieces')).toBeVisible();
  await page.getByRole('button', { name: 'Install and restart' }).click();
  await expect.poll(() => calls(page)).toContain('plugin:updater|download_and_install');
});

test('sidebar marks settings when an update is waiting', async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).__UPDATE = { rid: 1, currentVersion: '0.1.0', version: '0.2.0', body: '', rawJson: {} };
    (window as any).__CHECK_AT_START = true;
  });
  await open(page, 'today');
  await expect(page.getByRole('button', { name: 'Settings, update available' })).toBeVisible();
});
