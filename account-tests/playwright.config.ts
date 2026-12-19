import { defineConfig } from '@playwright/test';
const storage = '.wrangler/test-' + Date.now();
export default defineConfig({
  testDir: '.',
  workers: 1,
  timeout: 35000,
  use: { baseURL: 'http://127.0.0.1:8792', channel: process.env.CHROME_CHANNEL },
  webServer: {
    command: `npm run db:local -- --persist-to ${storage} && npm run build:accounts && npm run start:accounts -- --port 8792 --persist-to ${storage}`,
    cwd: process.cwd(),
    url: 'http://127.0.0.1:8792/api/auth/session',
    reuseExistingServer: false,
    timeout: 120000,
  },
});
