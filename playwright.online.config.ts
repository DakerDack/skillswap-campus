import { defineConfig, devices } from '@playwright/test';
import type { OnlineOptions } from './e2e/online-fixtures';

const releaseUrl = process.env.SKILLSWAP_RELEASE_URL;
if (!releaseUrl) {
  throw new Error('请将 SKILLSWAP_RELEASE_URL 设为待验收站点的根地址。');
}

const target = new URL(releaseUrl);
const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(target.hostname);
const secure = target.protocol === 'https:' || (loopback && target.protocol === 'http:');
if (
  !secure ||
  target.pathname !== '/' ||
  target.search ||
  target.hash ||
  target.username ||
  target.password
) {
  throw new Error('验收地址须为站点根地址。公开站点使用 HTTPS，本机回环可使用 HTTP。');
}

export default defineConfig<OnlineOptions>({
  testDir: './e2e',
  outputDir: 'test-results/online',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: target.origin,
    mockApiOnly: true,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'deployment', testMatch: '**/deployment.online.ts' },
    { name: 'journeys', testMatch: '**/smoke.spec.ts', dependencies: ['deployment'] },
  ],
});
