import { expect, test } from '@playwright/test';

test('骨架：首页及主要路由可打开', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /让校园里的技能/ })).toBeVisible();
  await page
    .getByRole('navigation', { name: '主导航' })
    .getByRole('link', { name: '探索技能' })
    .click();
  await expect(page.getByRole('heading', { name: '探索技能' })).toBeVisible();
});

test('骨架：可切换演示身份', async ({ page }) => {
  await page.goto('/');
  const user = page.getByRole('combobox', { name: '演示身份' });
  await user.selectOption('demo-b');
  await expect(user).toHaveValue('demo-b');
});

for (const [path, heading] of [
  ['/publish', '发布技能或需求'],
  ['/listings/listing-photo', '技能信息详情'],
  ['/bookings', '我的预约'],
  ['/bookings/accepted-offer', '预约详情'],
  ['/profile', '个人中心'],
  ['/missing-page', '404 · 页面不存在'],
]) {
  test(`公共路由可直接访问与刷新：${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
  });
}

test('生产预览：MSW可写、站内导航保留数据、刷新恢复种子', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /让校园里的技能/ })).toBeVisible();
  const created = await page.evaluate(async () => {
    const response = await fetch('/api/listings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Demo-User': 'demo-a' },
      body: JSON.stringify({
        kind: 'offer',
        title: '浏览器Mock隔离验证',
        category: '测试',
        description: '仅验证公共数据层。',
      }),
    });
    return response.json();
  });
  expect(created.ok).toBe(true);
  await page.getByRole('combobox', { name: '演示身份' }).selectOption('demo-b');
  await page
    .getByRole('navigation', { name: '主导航' })
    .getByRole('link', { name: '探索技能' })
    .click();
  const readListing = async (id: string) =>
    page.evaluate(async (listingId) => {
      const response = await fetch(`/api/listings/${listingId}`, {
        headers: { 'X-Demo-User': 'demo-b' },
      });
      return response.json();
    }, id);
  expect((await readListing(created.data.id)).data.title).toBe('浏览器Mock隔离验证');
  await page.reload();
  await expect(page.getByRole('heading', { name: '探索技能', exact: true })).toBeVisible();
  expect((await readListing(created.data.id)).error.code).toBe('NOT_FOUND');
});

test('公共组合接缝：A详情挂载B申请、C详情挂载B响应', async ({ page }) => {
  await page.goto('/listings/listing-photo');
  await page.getByRole('combobox', { name: '演示身份' }).selectOption('demo-b');
  await expect(page.getByRole('region', { name: '预约申请' })).toContainText('listing-photo');
  await page.goto('/bookings/accepted-offer');
  await expect(page.getByRole('region', { name: '预约响应' })).toContainText('accepted-offer');
});

test.skip('业务流程 A：技能提供 → 预约 → 接受 → 完成 → 评价', async () => {
  // 三人集成后补齐真实交互断言。未开发前不能虚报通过。
});

test.skip('业务流程 B：发布求助 → 回应 → 预约 → 完成 → 评价', async () => {
  // 三人集成后补齐真实交互断言。未开发前不能虚报通过。
});
