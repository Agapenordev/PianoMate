import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  // The user always prefers dark: theme 0 (follow the system) renders dark here.
  use: { baseURL: 'http://localhost:5173', colorScheme: 'dark', viewport: { width: 1440, height: 960 } },
  webServer: { command: 'npm run dev', url: 'http://localhost:5173', reuseExistingServer: true },
});
