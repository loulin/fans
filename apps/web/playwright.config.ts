import { defineConfig, devices } from '@playwright/test';
import path from 'node:path';

const WEB_PORT = Number(process.env.PLAYWRIGHT_WEB_PORT ?? 3100);
const MOCK_PORT = Number(process.env.PLAYWRIGHT_MOCK_PORT ?? 4101);

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  expect: {
    timeout: 5_000,
  },
  reporter: 'list',
  use: {
    baseURL: `http://127.0.0.1:${WEB_PORT}`,
    trace: 'retain-on-failure',
    headless: true,
  },
  workers: 1,
  webServer: {
    command: `pnpm --filter @fans/web dev --hostname 127.0.0.1 --port ${WEB_PORT}`,
    url: `http://127.0.0.1:${WEB_PORT}`,
    reuseExistingServer: !process.env.CI,
    cwd: path.resolve(__dirname, '..', '..'),
    env: {
      ...process.env,
      API_BASE_URL: `http://127.0.0.1:${MOCK_PORT}`,
    },
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
