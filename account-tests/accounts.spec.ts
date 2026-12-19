import { expect, test, type Page } from '@playwright/test';
import { fillCategory } from '../e2e/category-helpers';
const password = 'campus-test-987';
const uid = () => '同学' + Math.random().toString(36).slice(2, 10);
async function register(page: Page, name: string, next = '/profile') {
  await page.goto('/register?next=' + encodeURIComponent(next));
  await page.locator('[name=name]').fill(name);
  await page.locator('[name=password]').fill(password);
  await page.locator('[name=confirm]').fill(password);
  await page.getByRole('button', { name: '注册', exact: true }).click();
  await expect(page.locator('code')).toBeVisible();
  const code = await page.locator('code').innerText();
  await page.getByRole('button', { name: /已保存/ }).click();
  await expect(page.getByTitle(name)).toBeVisible();
  return code;
}
test('访客、登录回跳、错误密码、恢复码轮换与会话撤销', async ({ page, browser }) => {
  const name = uid();
  await page.goto('/publish');
  await expect(page.getByRole('heading', { name: '登录' })).toBeVisible();
  const key = await register(page, name);
  await page.reload();
  await expect(page.getByText('@' + name).first()).toBeVisible();
  expect((await page.context().cookies()).find((c) => c.name === 'skillswap')?.httpOnly).toBe(true);
  const other = await browser.newPage();
  await other.goto('/publish');
  await other.locator('[name=name]').fill(name);
  await other.locator('[name=password]').fill(password + 'x');
  await other.getByRole('button', { name: '登录', exact: true }).click();
  await expect(other.getByRole('alert')).toContainText('用户名或密码不正确');
  await other.locator('[name=password]').fill(password);
  await other.getByRole('button', { name: '登录', exact: true }).click();
  await expect(other).toHaveURL(/\/publish$/);
  await page.getByRole('button', { name: '退出登录' }).click();
  await expect(page).toHaveURL(/\/$/);
  for (const valid of [true, false]) {
    await page.goto('/recover');
    await page.locator('[name=name]').fill(name);
    await page.locator('[name=proof]').fill(key);
    await page.locator('[name=password]').fill(password + 'new');
    await page.locator('[name=confirm]').fill(password + 'new');
    await page.getByRole('button', { name: '重设密码' }).click();
    if (valid) {
      await expect(page.locator('code')).toBeVisible();
      await other.reload();
      await expect(other.getByRole('heading', { name: '登录' })).toBeVisible();
      await page.getByRole('button', { name: /已保存/ }).click();
      await page.getByRole('button', { name: '退出登录' }).click();
      await expect(page).toHaveURL(/\/$/);
    } else await expect(page.getByRole('alert')).toContainText('恢复码不正确');
  }
  await other.close();
});
for (const kind of ['offer', 'need']) {
  test('两个独立浏览器账号完成 ' + kind + ' 并保留历史', async ({ page, browser }) => {
    const other = await browser.newPage({ viewport: { width: 375, height: 812 }, hasTouch: true });
    const owner = uid(),
      applicant = uid();
    await register(page, owner, '/publish');
    const form = page.getByRole('form', { name: '帖子表单' });
    await form.getByLabel('帖子类型', { exact: true }).selectOption(kind);
    await form.getByLabel(/^标题/).fill(owner + '摄影');
    await fillCategory(form, '摄影');
    await form.getByLabel(/^详细说明/).fill('在校园里练习人像摄影。');
    await form.getByRole('button', { name: '发布帖子' }).click();
    await expect(page.getByRole('heading', { name: owner + '摄影', exact: true })).toBeVisible();
    const path = new URL(page.url()).pathname;
    await other.goto(path);
    await expect(other.getByText('登录后预约', { exact: false })).toBeVisible();
    await register(other, applicant, path);
    const denied = await other.evaluate(
      async ({ path, applicant, owner }) =>
        (
          await fetch('/api' + path, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              'X-Account': encodeURIComponent(applicant),
              'X-Demo-User': encodeURIComponent(owner),
            },
            body: JSON.stringify({ active: false }),
          })
        ).status,
      { path, applicant, owner },
    );
    expect(denied).toBe(403);
    const slot = other.getByRole('region', { name: '预约申请' });
    await slot
      .getByLabel('预约时间', { exact: true })
      .fill(new Date(Date.now() + 96 * 3600000).toISOString().slice(0, 16));
    await slot.getByRole('button', { name: '提交预约申请' }).click();
    await slot.getByRole('link', { name: '查看预约详情' }).click();
    await expect(other.getByRole('heading', { name: '预约详情', exact: true })).toBeVisible();
    await page.goto(other.url());
    await page.getByRole('button', { name: '接受预约' }).click();
    await expect(page.getByRole('status')).toContainText('已接受预约');
    const consumer = kind === 'offer' ? other : page;
    await consumer.reload();
    await consumer.getByRole('button', { name: '确认完成', exact: true }).click();
    await consumer.getByRole('combobox', { name: '评分', exact: true }).selectOption('5');
    await consumer.getByRole('textbox', { name: '评价内容', exact: true }).fill('学到了构图技巧');
    await consumer.getByRole('button', { name: '提交评价', exact: true }).click();
    await expect(consumer.getByRole('region', { name: '预约评价' })).toContainText(
      '学到了构图技巧',
    );
    await page.goto('/profile');
    await expect(page.getByRole('region', { name: '互助历史' })).toContainText(owner + '摄影');
    await other.close();
  });
}
test('重复注册、修改密码、跨标签退出和旧密码失效', async ({ page, browser }) => {
  const name = uid();
  const key = await register(page, name);
  const other = await browser.newPage();
  await other.goto('/register');
  await other.locator('[name=name]').fill(name.toUpperCase());
  await other.locator('[name=password]').fill(password);
  await other.locator('[name=confirm]').fill(password);
  await other.getByRole('button', { name: '注册', exact: true }).click();
  await expect(other.getByRole('alert')).toContainText('已有人使用');
  await page.getByRole('link', { name: '修改密码' }).click();
  await page.locator('[name=proof]').fill(password + 'wrong');
  await page.locator('[name=password]').fill(password + 'changed');
  await page.locator('[name=confirm]').fill(password + 'changed');
  await page.getByRole('button', { name: '修改密码' }).click();
  await expect(page.getByRole('alert')).toContainText('当前密码不正确');
  await page.locator('[name=proof]').fill(password);
  await page.getByRole('button', { name: '修改密码' }).click();
  await expect(page.locator('code')).toBeVisible();
  expect(await page.locator('code').innerText()).not.toBe(key);
  await page.getByRole('button', { name: /已保存/ }).click();
  const tab = await page.context().newPage();
  await tab.goto('/profile');
  await expect(tab.getByTitle(name)).toBeVisible();
  await page.getByRole('button', { name: '退出登录' }).click();
  await expect(tab.getByRole('heading', { name: '登录' })).toBeVisible();
  await tab.locator('[name=name]').fill(name);
  await tab.locator('[name=password]').fill(password);
  await tab.getByRole('button', { name: '登录', exact: true }).click();
  await expect(tab.getByRole('alert')).toContainText('用户名或密码不正确');
  await tab.locator('[name=password]').fill(password + 'changed');
  await tab.getByRole('button', { name: '登录', exact: true }).click();
  await expect(tab.getByTitle(name)).toBeVisible();
  await other.close();
});
test('访客不能写入，跨站提交被拒绝，重复失败受到限流', async ({ request, baseURL }) => {
  const headers = { Origin: baseURL!, 'X-Account': '-', 'X-Demo-User': 'demo-a' };
  const data = { name: uid(), password };
  expect((await request.post('/api/listings', { headers, data: {} })).status()).toBe(401);
  expect(
    (
      await request.post('/api/auth/register', {
        headers: { ...headers, Origin: 'https://example.org' },
        data,
      })
    ).status(),
  ).toBe(403);
  for (let i = 0; i < 13; i++) {
    const result = await request.post('/api/auth/recover', {
      headers,
      data: { ...data, proof: 'wrong' },
    });
    expect(result.status()).toBe(i === 12 ? 429 : 403);
  }
});
test('示例迁移可重跑、按分类平衡，不接收预约并能预填同类发布', async ({ page }) => {
  const name = uid();
  await register(page, name);
  const listings = await page.evaluate(
    async (name) =>
      (
        await (
          await fetch('/api/listings', { headers: { 'X-Account': encodeURIComponent(name) } })
        ).json()
      ).data as import('../src/shared/contracts').Listing[],
    name,
  );
  const examples = listings.filter((item) => item.ownerId === 'SkillSwap 示例');
  expect(examples).toHaveLength(60);
  expect(new Set(examples.map((item) => item.title)).size).toBe(60);
  const categories = new Set(examples.map((item) => item.category));
  expect(categories.size).toBe(10);
  for (const category of categories)
    for (const kind of ['need', 'offer'])
      expect(
        examples.filter((item) => item.category === category && item.kind === kind),
      ).toHaveLength(3);
  const result = await page.evaluate(async (name) => {
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Account': encodeURIComponent(name) },
      body: JSON.stringify({
        listingId: 'listing-python',
        scheduledAt: new Date(Date.now() + 86400000).toISOString(),
      }),
    });
    return [response.status, (await response.json()).error?.code];
  }, name);
  expect(result).toEqual([409, 'INVALID_STATE']);
  await page.goto('/listings/listing-python');
  await expect(page.getByText('示例 · 不可预约')).toBeVisible();
  await expect(page.getByRole('region', { name: '预约申请' })).toHaveCount(0);
  await page.getByRole('link', { name: '发布同类帖子' }).click();
  const form = page.getByRole('form', { name: '帖子表单' });
  await expect(form.getByLabel('帖子类型', { exact: true })).toHaveValue('need');
  await expect(form.getByLabel(/^分类/)).toHaveValue('编程');
  await expect(form.getByLabel(/^标题/)).toHaveValue('');
  await expect(form.getByLabel(/^详细说明/)).toHaveValue('');
});
