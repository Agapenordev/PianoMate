import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';

/** Opens the app with IPC mocked: `fixture` (a view dumped from Rust) is the current view, commands are recorded. */
export async function open(page: Page, fixture: string, overrides: Record<string, unknown> = {}) {
  const view = { ...JSON.parse(readFileSync(new URL(`fixtures/${fixture}.json`, import.meta.url), 'utf8')), ...overrides };
  await page.addInitScript((v) => {
    (window as any).__TEST_VIEW = v;
    (window as any).__sent = [];
  }, view);
  await page.goto('/');
  await page.locator(`[data-screen="${view.screen}"]`).waitFor();
}

/** The commands the app has sent so far. */
export function sent(page: Page): Promise<unknown[]> {
  return page.evaluate(() => (window as any).__sent);
}

/** Sends an event to the page as Rust would. */
export async function emit(page: Page, event: string, payload: unknown) {
  await page.evaluate(([e, p]) => (window as any).__emit(e, p), [event, payload] as const);
}
