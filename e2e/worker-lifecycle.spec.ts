import { expect, test, type Page } from '@playwright/test';

async function listings(page: Page) {
  return page.evaluate(async () => {
    const response = await fetch('/api/listings', { headers: { 'X-Demo-User': 'demo-a' } });
    return { status: response.status, body: await response.json() };
  });
}

async function ready(page: Page) {
  await expect(page.getByRole('combobox', { name: '演示身份' })).toBeVisible();
  const result = await listings(page);
  expect(result.status).toBe(200);
  expect(result.body.ok).toBe(true);
  return result.body.data;
}

test('CLIENT_CLOSED 后 registration 可更新，空闲 bypass，刷新重新启用真实 Mock', async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/explore');
  await ready(page);
  const result = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration?.active) throw new Error('Missing active Mock Worker');
    const script = await fetch(registration.active.scriptURL, { cache: 'no-store' });
    registration.active.postMessage('CLIENT_CLOSED');
    // Deliberately let the real worker process its last-client cleanup before updating.
    await new Promise((resolve) => setTimeout(resolve, 150));
    const idle = await fetch('/api/listings', { headers: { 'X-Demo-User': 'demo-a' } });
    const updates: { ok: boolean; message?: string }[] = [];
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        await registration.update();
        updates.push({ ok: true });
      } catch (error) {
        updates.push({
          ok: false,
          message: error instanceof Error ? error.message : String(error),
        });
      }
    }
    return {
      scriptStatus: script.status,
      scriptBytes: (await script.arrayBuffer()).byteLength,
      idleStatus: idle.status,
      idleContentType: idle.headers.get('content-type'),
      registrationExists: !!(await navigator.serviceWorker.getRegistration()),
      updates,
    };
  });
  await testInfo.attach('last-client-cleanup.json', {
    body: JSON.stringify(result, null, 2),
    contentType: 'application/json',
  });
  expect(result.scriptStatus).toBe(200);
  expect(result.idleStatus).toBe(200);
  expect(result.idleContentType).toContain('text/html');
  expect(result.updates).toEqual([{ ok: true }, { ok: true }, { ok: true }]);
  expect(result.registrationExists).toBe(true);
  await page.reload();
  await ready(page);
  expect(errors).toEqual([]);
});

test('冷暖缓存下整页 goto、reload 与深链均保留 Worker 并返回真实 Mock JSON', async ({
  page,
  context,
}, testInfo) => {
  const errors: string[] = [];
  const checks: { cacheDisabled: boolean; path: string; scriptURL: string; status: number }[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const session = await context.newCDPSession(page);
  await session.send('Network.enable');
  for (const cacheDisabled of [true, false]) {
    await session.send('Network.setCacheDisabled', { cacheDisabled });
    for (const path of ['/', '/explore', '/listings/listing-photo', '/bookings/accepted-offer']) {
      await page.goto(path);
      await ready(page);
      await page.reload();
      await ready(page);
      const scriptURL = await page.evaluate(async () => {
        const registration = await navigator.serviceWorker.getRegistration();
        if (!registration?.active) throw new Error('Missing Worker after full navigation');
        await registration.update();
        return registration.active.scriptURL;
      });
      const response = await page.request.get(scriptURL);
      checks.push({ cacheDisabled, path, scriptURL, status: response.status() });
      expect(response.status()).toBe(200);
    }
  }
  await testInfo.attach('full-navigation.json', {
    body: JSON.stringify({ checks, errors }, null, 2),
    contentType: 'application/json',
  });
  expect(errors).toEqual([]);
});

test('稳定 Worker 不改变 SPA 数据保留与整页刷新恢复种子的契约', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/explore');
  await ready(page);
  const created = await page.evaluate(async () => {
    const response = await fetch('/api/listings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Demo-User': 'demo-a' },
      body: JSON.stringify({
        kind: 'offer',
        title: 'Worker生命周期测试',
        category: '测试',
        description: '仅用于验证刷新隔离，不能持久保存。',
      }),
    });
    return response.json();
  });
  expect(created.ok).toBe(true);
  await page
    .getByRole('navigation', { name: '主导航' })
    .getByRole('link', { name: '首页', exact: true })
    .click();
  expect(
    (await listings(page)).body.data.some((item: { id: string }) => item.id === created.data.id),
  ).toBe(true);
  await page
    .getByRole('navigation', { name: '主导航' })
    .getByRole('link', { name: '探索技能', exact: true })
    .click();
  expect(
    (await listings(page)).body.data.some((item: { id: string }) => item.id === created.data.id),
  ).toBe(true);
  await page.reload();
  await ready(page);
  expect(
    (await listings(page)).body.data.some((item: { id: string }) => item.id === created.data.id),
  ).toBe(false);
  expect(errors).toEqual([]);
});

test('已有官方旧 Worker 注册可迁移到稳定 Worker，深链与再次刷新正常', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  // A same-origin document without the new app bootstraps the genuine old worker.
  await page.goto('/mockServiceWorker.js');
  const legacyScript = await page.evaluate(async () => {
    await navigator.serviceWorker.register('/mockServiceWorker.js');
    const registration = await navigator.serviceWorker.ready;
    const worker = registration.active;
    if (!worker) throw new Error('Legacy Worker did not activate');
    await new Promise<void>((resolve) => {
      const listener = (event: MessageEvent) => {
        if (event.data.type === 'MOCKING_ENABLED') {
          navigator.serviceWorker.removeEventListener('message', listener);
          resolve();
        }
      };
      navigator.serviceWorker.addEventListener('message', listener);
      worker.postMessage('MOCK_ACTIVATE');
    });
    addEventListener('beforeunload', () => worker.postMessage('CLIENT_CLOSED'));
    return worker.scriptURL;
  });
  expect(legacyScript).toMatch(/\/mockServiceWorker\.js$/);
  await page.goto('/listings/listing-photo');
  await ready(page);
  await expect(page.getByRole('heading', { name: '校园摄影入门指导', exact: true })).toBeVisible();
  const activeScript = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    return registration?.active?.scriptURL;
  });
  expect(activeScript).toMatch(/\/skillswapMockServiceWorker\.js$/);
  await page.reload();
  await ready(page);
  expect(errors).toEqual([]);
});
