import { expect } from '@playwright/test';
import { test } from './online-fixtures';

test('共享海报选择轻量格式并保留原图回退、尺寸与透明度布局', async ({ page }) => {
  await page.goto('/explore');
  for (const [art, file, width, height] of [
    ['photo', 'camera-cutout', 1536, 1024],
    ['code', 'coding-desk', 1448, 1086],
  ] as const) {
    const image = page.locator(`article[data-art="${art}"] img`);
    await expect(image).toHaveAttribute('src', `/creative/round-2/${file}.png`);
    await expect(image).toHaveAttribute('width', String(width));
    await expect(image).toHaveAttribute('height', String(height));
    await expect
      .poll(() =>
        image.evaluate((el) => {
          const img = el as HTMLImageElement;
          return { complete: img.complete, width: img.naturalWidth, height: img.naturalHeight };
        }),
      )
      .toEqual({ complete: true, width, height });
    expect(await image.evaluate((el) => (el as HTMLImageElement).currentSrc)).toContain(
      `${file}.webp`,
    );
  }
});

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
