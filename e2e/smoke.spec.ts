import { fillCategory } from './category-helpers';
import { expect, type Page } from '@playwright/test';
import { test } from './online-fixtures';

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
  await expect(page.getByRole('region', { name: '预约申请' })).toBeVisible();
  await page.goto('/bookings/accepted-offer');
  await expect(page.getByRole('region', { name: '预约响应' })).toBeVisible();
});

function switchIdentity(page: Page, user: 'demo-a' | 'demo-b') {
  return page.getByRole('combobox', { name: '演示身份' }).selectOption(user);
}

function navigate(page: Page, title: string) {
  return page
    .getByRole('navigation', { name: '主导航' })
    .getByRole('link', { name: title })
    .click();
}

async function requireBookingUi(page: Page) {
  await page.goto('/listings/listing-photo');
  await switchIdentity(page, 'demo-b');
  const request = page.getByRole('region', { name: '预约申请' });
  await expect(request).toBeVisible();
  await expect(request.getByRole('button', { name: '提交预约申请' })).toBeVisible();
}

async function requestBooking(page: Page, hoursFromNow: number) {
  const scheduledAt = await page.evaluate((hours) => {
    const date = new Date(Date.now() + hours * 3_600_000);
    return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
  }, hoursFromNow);
  const request = page.getByRole('region', { name: '预约申请' });
  await request.getByLabel('预约时间', { exact: true }).fill(scheduledAt);
  await request.getByLabel('留言（可选）').fill('希望按这个时间完成互助。');
  await request.getByRole('button', { name: '提交预约申请' }).click();
  await expect(request.getByRole('status')).toContainText('预约申请已提交');
  await request.getByRole('link', { name: '查看预约详情' }).click();
  await expect(page.getByRole('heading', { name: '预约详情', exact: true })).toBeVisible();
}

for (const { name, kind, title, publisher, requester, comment } of [
  {
    name: 'A',
    kind: 'offer',
    title: '校园素描练习课',
    publisher: 'demo-a',
    requester: 'demo-b',
    comment: '我练习了线条和阴影画法。',
  },
  {
    name: 'B',
    kind: 'need',
    title: '想学习校园地图绘制',
    publisher: 'demo-b',
    requester: 'demo-a',
    comment: '我完成了校园地图并理解图例的用法。',
  },
] as const) {
  test(`业务流程 ${name}：发布 → 申请 → 接受 → 确认完成 → 评价与历史`, async ({ page }) => {
    await requireBookingUi(page);
    await switchIdentity(page, publisher);
    await navigate(page, '发布需求');
    const form = page.getByRole('form', { name: '帖子表单' });
    await form.getByLabel('帖子类型', { exact: true }).selectOption(kind);
    await form.getByLabel(/^标题/).fill(title);
    await fillCategory(form, '校园学习');
    await form.getByLabel(/^详细说明/).fill('希望在校园里开展一次一小时的实际练习。');
    await form.getByRole('button', { name: '发布帖子' }).click();
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();

    await switchIdentity(page, requester);
    await navigate(page, '探索技能');
    await page
      .getByRole('article', { name: title, exact: true })
      .getByRole('link', { name: '查看详情' })
      .click();
    await requestBooking(page, 96);
    const bookingPath = new URL(page.url()).pathname;
    const actions = page.getByRole('region', { name: '预约响应' });
    const info = page.getByRole('region', { name: '预约信息' });
    await expect(info.getByText('待处理', { exact: true })).toBeVisible();

    await switchIdentity(page, publisher);
    await actions.getByRole('button', { name: '接受预约' }).click();
    await expect(actions.getByRole('status')).toContainText('已接受预约。');
    await expect(info.getByText('已接受', { exact: true })).toBeVisible();
    await expect(actions.getByRole('button', { name: '取消预约' })).toBeVisible();
    const complete = page.getByRole('button', { name: '确认完成', exact: true });
    if (publisher !== 'demo-b') {
      await expect(complete).toHaveCount(0);
      await switchIdentity(page, 'demo-b');
    }
    await complete.click();
    await expect(info.getByText('已完成', { exact: true })).toBeVisible();
    await expect(actions.getByText('此预约已结束，无法继续操作。', { exact: true })).toBeVisible();
    await expect(actions.getByRole('button', { name: '取消预约' })).toHaveCount(0);

    await page.getByRole('combobox', { name: '评分', exact: true }).selectOption('5');
    await page.getByRole('textbox', { name: '评价内容', exact: true }).fill(comment);
    await page.getByRole('button', { name: '提交评价', exact: true }).click();
    const review = page.getByRole('region', { name: '预约评价' });
    await expect(review.getByText('已评价 · 5 / 5 分', { exact: true })).toBeVisible();
    await expect(review).toContainText(comment);

    await navigate(page, '个人中心');
    const history = page.getByRole('region', { name: '互助历史' });
    await expect(history).toContainText(title);
    await expect(history).toContainText(comment);
    await history.locator(`a[href="${bookingPath}"]`).click();
    await expect(review).toContainText(comment);
  });
}

test('业务冲突：提供者已有重叠预约时保持待处理并显示反馈', async ({ page }) => {
  await requireBookingUi(page);
  // 种子预约从初始化时间起 48 小时开始，申请从其开始后约半小时安排。
  await requestBooking(page, 48.5);
  await switchIdentity(page, 'demo-a');
  const actions = page.getByRole('region', { name: '预约响应' });
  await actions.getByRole('button', { name: '接受预约' }).click();
  await expect(actions.getByRole('alert')).toContainText('提供者在此时段已有预约。');
  const info = page.getByRole('region', { name: '预约信息' });
  await expect(info.getByText('待处理', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '确认完成' })).toHaveCount(0);
});

for (const { actor, action, state } of [
  { actor: 'demo-a', action: '拒绝预约', state: '已拒绝' },
  { actor: 'demo-b', action: '取消预约', state: '已取消' },
] as const) {
  test(`预约接缝：${action}后详情更新为${state}`, async ({ page }) => {
    await requireBookingUi(page);
    await switchIdentity(page, actor);
    await navigate(page, '我的预约');
    await page.locator('a[href="/bookings/pending-offer"]').click();
    const info = page.getByRole('region', { name: '预约信息' });
    const actions = page.getByRole('region', { name: '预约响应' });
    await expect(info.getByText('待处理', { exact: true })).toBeVisible();
    await actions.getByRole('button', { name: action }).click();
    await expect(info.getByText(state, { exact: true })).toBeVisible();
    await expect(actions.getByRole('button', { name: action })).toHaveCount(0);
  });
}
