import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect } from '@playwright/test';
import { test } from './online-fixtures';

const workerPath = '/skillswapMockServiceWorker.js';
const bookingPath = '/bookings/accepted-offer';
const expectedWorkerHash = createHash('sha256')
  .update(readFileSync(new URL(`../public${workerPath}`, import.meta.url)))
  .digest('hex');

test('部署根路径直接提供 Worker，预约深链和刷新继续使用同源 Mock', async ({ request, page }) => {
  const worker = await request.get(workerPath, { maxRedirects: 0 });
  expect(worker.status()).toBe(200);
  expect(worker.headers()['content-type']).toMatch(
    /^(?:application|text)\/(?:x-)?(?:java|ecma)script(?:;|$)/i,
  );
  expect(
    createHash('sha256')
      .update(await worker.body())
      .digest('hex'),
  ).toBe(expectedWorkerHash);

  const deepLink = await request.get(bookingPath, { maxRedirects: 0 });
  expect(deepLink.status()).toBe(200);
  expect(deepLink.headers()['content-type']).toMatch(/^text\/html(?:;|$)/i);

  await page.goto(bookingPath);
  const rootUrl = new URL('/', deepLink.url());
  const expectedWorkerUrl = new URL(workerPath, rootUrl).href;
  const title = page.getByRole('heading', { name: '预约详情', exact: true });
  const bookingStatus = page
    .getByRole('region', { name: '预约信息' })
    .getByText('已接受', { exact: true });
  await expect(title).toBeVisible();
  await expect(bookingStatus).toBeVisible();
  await page.reload();
  await expect(title).toBeVisible();
  await expect(bookingStatus).toBeVisible();
  await expect(page).toHaveURL(new URL(bookingPath, rootUrl).href);
  await expect
    .poll(() =>
      page.evaluate(async () => ({
        controller: navigator.serviceWorker.controller?.scriptURL,
        scope: (await navigator.serviceWorker.getRegistration('/'))?.scope,
      })),
    )
    .toEqual({ controller: expectedWorkerUrl, scope: rootUrl.href });

  const apiUrl = new URL('/api/listings', rootUrl).href;
  const mockResponse = page.waitForResponse(
    (response) => response.url() === apiUrl && response.request().method() === 'GET',
  );
  const data: unknown = await page.evaluate(async () => {
    const response = await fetch('/api/listings', {
      headers: { 'X-Demo-User': 'demo-a' },
    });
    return response.json();
  });
  const response = await mockResponse;
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toMatch(/^application\/json(?:;|$)/i);
  expect(response.fromServiceWorker()).toBe(true);
  expect(data).toMatchObject({
    ok: true,
    data: expect.arrayContaining([expect.objectContaining({ id: 'listing-photo' })]),
  });
});
