import { expect } from '@playwright/test';
import { test } from './online-fixtures';

test('静态图片和字体直接加载，只有同源 API 经过 Mock Worker', async ({ page }) => {
  await page.goto('/publish');
  await expect(page.getByRole('form', { name: '帖子表单' })).toBeVisible();

  for (const path of ['/creative/round-2/camera-cutout.png', '/creative/anton.ttf']) {
    const url = new URL(`${path}?worker-boundary`, page.url()).href;
    const responsePromise = page.waitForResponse(url);
    const bytes = await page.evaluate(async (url) => {
      const response = await fetch(url);
      return (await response.arrayBuffer()).byteLength;
    }, url);
    const response = await responsePromise;
    expect(response.status()).toBe(200);
    expect(bytes).toBeGreaterThan(0);
    expect(response.fromServiceWorker()).toBe(false);
  }

  const apiResponse = page.waitForResponse(new URL('/api/listings', page.url()).href);
  const result = await page.evaluate(async () => {
    const response = await fetch('/api/listings', { headers: { 'X-Demo-User': 'demo-a' } });
    return response.json();
  });
  expect((await apiResponse).fromServiceWorker()).toBe(true);
  expect(result).toMatchObject({ ok: true });
});
