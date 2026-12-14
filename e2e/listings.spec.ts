import { fillCategory } from './category-helpers';
import { expect, test, type Page } from '@playwright/test';

type FetchControlWindow = Window & {
  __listingFetchHeld?: boolean;
  __listingFetchConsumed?: boolean;
  __releaseListingFetch?: () => void;
};

const nav = (page: Page, name: string) =>
  page.getByRole('navigation', { name: '主导航' }).getByRole('link', { name, exact: true });
const form = (page: Page) => page.getByRole('form', { name: '帖子表单' });
const card = (page: Page, title: string) => page.getByRole('article', { name: title, exact: true });

async function fillListing(
  page: Page,
  title: string,
  category = '学习',
  description = '同学之间互相帮助。',
) {
  await form(page).getByLabel(/^标题/).fill(title);
  await fillCategory(form(page), category);
  await form(page)
    .getByLabel(/^详细说明/)
    .fill(description);
}

async function listingData(page: Page, id: string, actorId = 'demo-a') {
  return page.evaluate(
    async ({ listingId, actor }) => {
      const response = await fetch(`/api/listings/${encodeURIComponent(listingId)}`, {
        headers: { 'X-Demo-User': actor },
      });
      return response.json();
    },
    { listingId: id, actor: actorId },
  );
}

/** 仅故障和慢响应场景使用；普通读写始终由真实 MSW 处理。 */
async function controlOneFetch(page: Page, path: string, method: string, action: 'fail' | 'hold') {
  await page.addInitScript(
    ({ targetPath, targetMethod, operation }) => {
      const original = window.fetch.bind(window);
      let armed = true;
      window.fetch = async (input, init) => {
        const url = new URL(input instanceof Request ? input.url : String(input), location.href);
        const requestMethod = (
          init?.method ?? (input instanceof Request ? input.method : 'GET')
        ).toUpperCase();
        if (!armed || url.pathname !== targetPath || requestMethod !== targetMethod)
          return original(input, init);
        armed = false;
        if (operation === 'fail') throw new TypeError('Injected single-request network failure');
        const response = await original(input, init);
        const control = window as FetchControlWindow;
        const originalJson = response.json.bind(response);
        response.json = async () => {
          const result = await originalJson();
          control.__listingFetchConsumed = true;
          return result;
        };
        control.__listingFetchHeld = true;
        await new Promise<void>((resolve) => {
          control.__releaseListingFetch = resolve;
        });
        return response;
      };
    },
    { targetPath: path, targetMethod: method, operation: action },
  );
}

async function waitHeld(page: Page) {
  await expect
    .poll(() => page.evaluate(() => Boolean((window as FetchControlWindow).__listingFetchHeld)))
    .toBe(true);
}

async function releaseFetch(page: Page) {
  await page.evaluate(() => {
    const release = (window as FetchControlWindow).__releaseListingFetch;
    if (!release) throw new Error('Expected a held request');
    release();
  });
  await expect
    .poll(() => page.evaluate(() => Boolean((window as FetchControlWindow).__listingFetchConsumed)))
    .toBe(true);
}

for (const [kind, label, title] of [
  ['offer', '提供技能', '摄影构图陪练'],
  ['need', '寻求帮助', '需要英语口语练习'],
] as const) {
  test(`A：真实发布 ${kind} 后可在探索、详情和我的发布找到`, async ({ page }) => {
    await page.goto('/publish');
    await form(page).getByLabel('帖子类型', { exact: true }).selectOption({ label });
    await fillListing(page, `  ${title}  `, ' 自定义分类 ', ' 希望与同学一起练习。 ');
    await form(page).getByRole('button', { name: '发布帖子', exact: true }).click();
    await expect(page).toHaveURL(/\/listings\/[^/]+$/);
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: '帖子发布成功' })).toBeVisible();
    const id = new URL(page.url()).pathname.split('/').at(-1)!;
    expect((await listingData(page, id)).data).toMatchObject({
      kind,
      title,
      ownerId: 'demo-a',
      category: '自定义分类',
      description: '希望与同学一起练习。',
      active: true,
    });
    await nav(page, '探索技能').click();
    await expect(card(page, title)).toContainText(label);
    await card(page, title).getByRole('link', { name: '查看详情' }).click();
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
    await nav(page, '个人中心').click();
    await expect(
      page.getByRole('region', { name: '我的发布' }).getByRole('article', { name: title }),
    ).toContainText('已上架');
  });
}

test('A：关键词、供需类型和精确分类可组合筛选，支持空结果及清空', async ({ page }) => {
  await page.goto('/explore');
  const filters = page.getByRole('form', { name: '筛选帖子' });
  await expect(page.getByRole('article')).toHaveCount(20);
  await filters.getByLabel('关键词', { exact: true }).fill('pYtHoN');
  await filters.getByLabel('关键词', { exact: true }).press('Enter');
  await expect(page.getByRole('article')).toHaveCount(1);
  await expect(card(page, '希望学习 Python 入门')).toBeVisible();
  await filters.getByLabel('关键词', { exact: true }).fill('');
  await filters.getByLabel('供需类型', { exact: true }).selectOption({ label: '提供技能' });
  await fillCategory(filters, '摄影');
  await filters.getByRole('button', { name: '应用筛选' }).click();
  await expect(card(page, '校园摄影入门指导')).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(1);
  await fillCategory(filters, '摄');
  await filters.getByRole('button', { name: '应用筛选' }).click();
  await expect(page.getByRole('article')).toHaveCount(0);
  await expect(page.getByRole('main')).toContainText('没有符合条件的帖子');
  await filters.getByRole('button', { name: '清空筛选' }).click();
  await expect(page.getByRole('article')).toHaveCount(20);
  await expect(filters.getByLabel('关键词', { exact: true })).toHaveValue('');
  await expect(filters.getByLabel('分类', { exact: true })).toHaveValue('');
  await expect(filters.getByLabel('供需类型', { exact: true })).toHaveValue('');
});

test('A：作者编辑、取消编辑、下架和重新上架均改变真实共享数据', async ({ page }) => {
  await page.goto('/listings/listing-photo');
  await expect(page.getByRole('region', { name: '帖子评价' })).toContainText(
    '指导清晰，很有帮助。',
  );
  await page.getByRole('button', { name: '编辑帖子', exact: true }).click();
  await form(page).getByLabel(/^标题/).fill('不应保存的草稿');
  await form(page).getByRole('button', { name: '取消编辑' }).click();
  await expect(page.getByRole('heading', { name: '校园摄影入门指导', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '编辑帖子', exact: true }).click();
  await expect(form(page).getByRole('combobox', { name: '帖子类型', exact: true })).toHaveCount(0);
  await expect(form(page)).toContainText('发布后不可更改');
  await fillListing(page, '  摄影周末互助  ', ' 影像 ', ' 更新后的互助安排。 ');
  await form(page).getByRole('button', { name: '保存修改' }).click();
  await expect(form(page)).toHaveCount(0);
  await expect(page.getByRole('heading', { name: '摄影周末互助', exact: true })).toBeVisible();
  expect((await listingData(page, 'listing-photo')).data).toMatchObject({
    title: '摄影周末互助',
    category: '影像',
    description: '更新后的互助安排。',
    kind: 'offer',
    ownerId: 'demo-a',
  });
  await page.getByRole('button', { name: '下架帖子', exact: true }).click();
  await expect(page.getByRole('button', { name: '上架帖子', exact: true })).toBeVisible();
  expect((await listingData(page, 'listing-photo')).data.active).toBe(false);
  await nav(page, '探索技能').click();
  await expect(card(page, '摄影周末互助')).toHaveCount(0);
  await nav(page, '个人中心').click();
  const ownCard = page
    .getByRole('region', { name: '我的发布' })
    .getByRole('article', { name: '摄影周末互助' });
  await expect(ownCard).toContainText('已下架');
  await ownCard.getByRole('link', { name: '查看详情' }).click();
  await page.getByRole('button', { name: '上架帖子', exact: true }).click();
  await expect(page.getByRole('button', { name: '下架帖子', exact: true })).toBeVisible();
  expect((await listingData(page, 'listing-photo')).data.active).toBe(true);
  await nav(page, '探索技能').click();
  await expect(card(page, '摄影周末互助')).toBeVisible();
  const booking = await page.evaluate(async () =>
    (
      await fetch('/api/bookings/accepted-offer', {
        headers: { 'X-Demo-User': 'demo-a' },
      })
    ).json(),
  );
  expect(booking.data.status).toBe('ACCEPTED');
});

test('A：切换身份更新作者权限与我的发布，他人不能查看下架详情', async ({ page }) => {
  await page.goto('/listings/listing-photo');
  await expect(page.getByRole('button', { name: '编辑帖子', exact: true })).toBeVisible();
  const user = page.getByRole('combobox', { name: '演示身份' });
  await user.selectOption('demo-b');
  await expect(page.getByRole('heading', { name: '校园摄影入门指导', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '编辑帖子', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: '下架帖子', exact: true })).toHaveCount(0);
  await expect(page.getByRole('region', { name: '预约申请' })).toBeVisible();
  const denied = await page.evaluate(async () =>
    (
      await fetch('/api/listings/listing-photo', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'X-Demo-User': 'demo-b' },
        body: JSON.stringify({ title: '越权修改' }),
      })
    ).json(),
  );
  expect(denied.error.code).toBe('FORBIDDEN');
  await user.selectOption('demo-a');
  await page.getByRole('button', { name: '下架帖子', exact: true }).click();
  await expect(page.getByRole('button', { name: '上架帖子', exact: true })).toBeVisible();
  await user.selectOption('demo-b');
  await expect(page.getByRole('alert')).toContainText('此帖子已下架');
  await expect(page.getByRole('heading', { name: '校园摄影入门指导', exact: true })).toHaveCount(0);
  await nav(page, '个人中心').click();
  await expect(
    page
      .getByRole('region', { name: '我的发布' })
      .getByRole('article', { name: '希望学习 Python 入门' }),
  ).toBeVisible();
  await user.selectOption('demo-a');
  const own = page.getByRole('region', { name: '我的发布' });
  await expect(own.getByRole('article', { name: '校园摄影入门指导' })).toContainText('已下架');
  await expect(own.getByRole('article', { name: '希望学习 Python 入门' })).toHaveCount(0);
});

test('A：不存在的帖子可反馈与重试，未知页面保留公共404', async ({ page }) => {
  await page.goto('/listings/no-such-listing');
  await expect(page.getByRole('heading', { name: '技能信息详情', exact: true })).toBeVisible();
  await expect(page.getByRole('alert')).toContainText('帖子不存在');
  await page.getByRole('button', { name: '重试', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('帖子不存在');
  await page.goto('/no-such-page');
  await expect(page.getByRole('heading', { name: '404 · 页面不存在', exact: true })).toBeVisible();
});

test('A：空白字段阻止提交并聚焦错误摘要，输入不丢失', async ({ page }) => {
  await page.goto('/publish');
  await fillListing(page, '   ', '   ', '   ');
  await form(page).getByRole('button', { name: '发布帖子', exact: true }).click();
  const summary = form(page).getByRole('alert');
  await expect(summary).toContainText('标题');
  await expect(summary).toContainText('分类');
  await expect(summary).toContainText('详细说明');
  await expect(summary).toBeFocused();
  await expect(form(page).getByLabel(/^分类/)).toHaveAttribute('aria-invalid', 'true');
  await expect(form(page).getByLabel(/^分类/)).toHaveCSS('border-top-color', 'rgb(160, 54, 39)');
  await expect(form(page).getByLabel(/^标题/)).toHaveValue('   ');
  await expect(page).toHaveURL(/\/publish$/);
  const listings = await page.evaluate(async () =>
    (
      await fetch('/api/listings', {
        headers: { 'X-Demo-User': 'demo-a' },
      })
    ).json(),
  );
  expect(listings.data).toHaveLength(20);
});

test('A：发布网络失败保留已填内容，可原表单重试成功', async ({ page }) => {
  await controlOneFetch(page, '/api/listings', 'POST', 'fail');
  await page.goto('/publish');
  await fillListing(page, '  失败后重试的互助  ', ' 学习 ', ' 保留这段说明。 ');
  await form(page).getByRole('button', { name: '发布帖子', exact: true }).click();
  await expect(form(page).getByRole('alert')).toContainText('请求失败');
  await expect(form(page).getByLabel(/^标题/)).toHaveValue('  失败后重试的互助  ');
  await expect(form(page).getByRole('textbox', { name: '自定义分类', exact: true })).toHaveValue(
    ' 学习 ',
  );
  await expect(form(page).getByLabel(/^详细说明/)).toHaveValue(' 保留这段说明。 ');
  await form(page).getByRole('button', { name: '重试', exact: true }).click();
  await expect(page).toHaveURL(/\/listings\/[^/]+$/);
  await expect(page.getByRole('heading', { name: '失败后重试的互助', exact: true })).toBeVisible();
});

test('A：编辑PATCH失败保留内容与原数据，原表单重试后保存', async ({ page }) => {
  await controlOneFetch(page, '/api/listings/listing-photo', 'PATCH', 'fail');
  await page.goto('/listings/listing-photo');
  await page.getByRole('button', { name: '编辑帖子', exact: true }).click();
  await fillListing(page, '  编辑失败后重试  ', ' 新分类 ', ' 保留未保存的说明。 ');
  await form(page).getByRole('button', { name: '保存修改', exact: true }).click();
  await expect(form(page).getByRole('alert')).toContainText('请求失败');
  await expect(form(page).getByLabel(/^标题/)).toHaveValue('  编辑失败后重试  ');
  await expect(form(page).getByRole('textbox', { name: '自定义分类', exact: true })).toHaveValue(
    ' 新分类 ',
  );
  await expect(form(page).getByLabel(/^详细说明/)).toHaveValue(' 保留未保存的说明。 ');
  expect((await listingData(page, 'listing-photo')).data.title).toBe('校园摄影入门指导');
  await form(page).getByRole('button', { name: '重试', exact: true }).click();
  await expect(form(page)).toHaveCount(0);
  await expect(page.getByRole('heading', { name: '编辑失败后重试', exact: true })).toBeVisible();
  expect((await listingData(page, 'listing-photo')).data).toMatchObject({
    title: '编辑失败后重试',
    category: '新分类',
    description: '保留未保存的说明。',
  });
});

test('A：下架PATCH失败保持已上架状态，重试后正确下架', async ({ page }) => {
  await controlOneFetch(page, '/api/listings/listing-photo', 'PATCH', 'fail');
  await page.goto('/listings/listing-photo');
  await page.getByRole('button', { name: '下架帖子', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('请求失败');
  await expect(page.getByRole('button', { name: '下架帖子', exact: true })).toBeEnabled();
  await expect(page.getByRole('button', { name: '上架帖子', exact: true })).toHaveCount(0);
  expect((await listingData(page, 'listing-photo')).data.active).toBe(true);
  await page.getByRole('button', { name: '重试', exact: true }).click();
  await expect(page.getByRole('button', { name: '上架帖子', exact: true })).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
  expect((await listingData(page, 'listing-photo')).data.active).toBe(false);
});

test('A：探索GET失败可以重试恢复真实列表', async ({ page }) => {
  await controlOneFetch(page, '/api/listings', 'GET', 'fail');
  await page.goto('/explore');
  await expect(page.getByRole('alert')).toContainText('请求失败');
  await page.getByRole('button', { name: '重试', exact: true }).click();
  await expect(page.getByRole('article')).toHaveCount(20);
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('A：评价GET失败不阻断帖子详情，可单独重试评价', async ({ page }) => {
  await controlOneFetch(page, '/api/reviews', 'GET', 'fail');
  await page.goto('/listings/listing-photo');
  await expect(page.getByRole('heading', { name: '校园摄影入门指导', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '编辑帖子', exact: true })).toBeVisible();
  const reviews = page.getByRole('region', { name: '帖子评价' });
  await expect(reviews.getByRole('alert')).toContainText('请求失败');
  await reviews.getByRole('button', { name: '重试', exact: true }).click();
  await expect(reviews).toContainText('指导清晰，很有帮助。');
  await expect(reviews).toContainText('5 / 5 分');
  await expect(reviews.getByRole('alert')).toHaveCount(0);
});

test('A：旧身份迟到的列表响应不会覆盖当前身份结果', async ({ page }) => {
  await controlOneFetch(page, '/api/listings', 'GET', 'hold');
  await page.goto('/profile');
  await waitHeld(page);
  const own = page.getByRole('region', { name: '我的发布' });
  await expect(own.getByRole('status')).toContainText('正在加载');
  await page.getByRole('combobox', { name: '演示身份' }).selectOption('demo-b');
  await expect(own.getByRole('article', { name: '希望学习 Python 入门' })).toBeVisible();
  await releaseFetch(page);
  await expect(own.getByRole('article', { name: '希望学习 Python 入门' })).toBeVisible();
  await expect(own.getByRole('article', { name: '校园摄影入门指导' })).toHaveCount(0);
});

test('A：慢发布期间禁用表单并阻止重复提交，真实仓库仅新增一条', async ({ page }) => {
  await controlOneFetch(page, '/api/listings', 'POST', 'hold');
  await page.goto('/publish');
  await fillListing(page, '仅发布一次');
  await form(page).getByRole('button', { name: '发布帖子', exact: true }).click();
  await waitHeld(page);
  await expect(form(page).getByRole('button', { name: '正在保存…', exact: true })).toBeDisabled();
  await expect(form(page).getByLabel(/^标题/)).toBeDisabled();
  await form(page).dispatchEvent('submit');
  await releaseFetch(page);
  await expect(page).toHaveURL(/\/listings\/[^/]+$/);
  const listings = await page.evaluate(async () =>
    (
      await fetch('/api/listings?ownerId=demo-a', {
        headers: { 'X-Demo-User': 'demo-a' },
      })
    ).json(),
  );
  expect(
    listings.data.filter((listing: { title: string }) => listing.title === '仅发布一次'),
  ).toHaveLength(1);
});

test('A：切换身份后旧发布响应不能导航或清除新身份草稿', async ({ page }) => {
  await controlOneFetch(page, '/api/listings', 'POST', 'hold');
  await page.goto('/publish');
  await fillListing(page, '甲的慢发布');
  await form(page).getByRole('button', { name: '发布帖子', exact: true }).click();
  await waitHeld(page);
  await page.getByRole('combobox', { name: '演示身份' }).selectOption('demo-b');
  await expect(form(page).getByLabel(/^标题/)).toHaveValue('');
  await fillListing(page, '乙未提交的草稿');
  await releaseFetch(page);
  await expect(page).toHaveURL(/\/publish$/);
  await expect(form(page).getByLabel(/^标题/)).toHaveValue('乙未提交的草稿');
  await expect(page.getByRole('combobox', { name: '演示身份' })).toHaveValue('demo-b');
});

test('A：切换身份后迟到的编辑响应不能恢复作者操作或成功提示', async ({ page }) => {
  await controlOneFetch(page, '/api/listings/listing-photo', 'PATCH', 'hold');
  await page.goto('/listings/listing-photo');
  await page.getByRole('button', { name: '编辑帖子', exact: true }).click();
  await form(page).getByLabel(/^标题/).fill('甲的慢编辑');
  await form(page).getByRole('button', { name: '保存修改' }).click();
  await waitHeld(page);
  await page.getByRole('combobox', { name: '演示身份' }).selectOption('demo-b');
  await expect(page.getByRole('heading', { name: '甲的慢编辑', exact: true })).toBeVisible();
  await releaseFetch(page);
  await expect(page.getByRole('button', { name: '编辑帖子', exact: true })).toHaveCount(0);
  await expect(page.getByText('修改已保存。', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('region', { name: '预约申请' })).toBeVisible();
});

test('A：窄屏可用键盘完成发布且页面无横向溢出', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/explore');
  await nav(page, '发布需求').focus();
  await page.keyboard.press('Enter');
  await expect(form(page)).toBeVisible();
  const title = form(page).getByLabel(/^标题/);
  await title.focus();
  await page.keyboard.type('窄屏键盘互助');
  await page.keyboard.press('Tab');
  await expect(form(page).getByLabel(/^分类/)).toBeFocused();
  await page.keyboard.press('Space');
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await expect(form(page).getByRole('textbox', { name: '自定义分类', exact: true })).toBeFocused();
  await page.keyboard.type('学习');
  await page.keyboard.press('Tab');
  await expect(form(page).getByLabel(/^详细说明/)).toBeFocused();
  await page.keyboard.type('通过键盘也可以填写和发布。');
  await page.keyboard.press('Tab');
  await expect(form(page).getByRole('button', { name: '发布帖子', exact: true })).toBeFocused();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  ).toBe(true);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: '窄屏键盘互助', exact: true })).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  ).toBe(true);
});
