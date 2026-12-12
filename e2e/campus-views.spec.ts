import { expect, test } from '@playwright/test';

test('校园场景基于当前结果，保留供需筛选、网址和详情返回位置', async ({ page }) => {
  await page.goto('/explore?kind=need');
  const scenes = page.getByRole('group', { name: '校园场景' });
  const create = scenes.getByRole('button', { name: '社团创作', exact: true });
  await expect(create).toBeVisible();
  const apply = page.getByRole('button', { name: '应用筛选' });
  await apply.hover();
  await expect(apply).toHaveCSS('background-color', 'rgb(246, 138, 82)');
  await expect(apply).toHaveCSS('border-top-width', '0px');
  await create.focus();
  await page.keyboard.press('Enter');
  await expect(create).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('article')).toHaveCount(3);
  await expect(page).toHaveURL(/kind=need&scene=creative$/);
  await page.reload();
  await expect(page.getByRole('article')).toHaveCount(3);
  const row = page.getByRole('article', { name: '求助钢琴识谱与双手配合' });
  const link = row.getByRole('link', { name: '查看详情' });
  await link.click();
  await page.getByRole('link', { name: '返回探索' }).click();
  await expect(link).toBeFocused();
  await expect(create).toHaveAttribute('aria-pressed', 'true');
  await scenes.getByRole('button', { name: '全部场景' }).click();
  await expect(page.getByRole('article')).toHaveCount(10);
  await expect(page).toHaveURL(/explore\?kind=need$/);
  await page.getByLabel('关键词').fill('课');
  await create.click();
  await expect(page.getByLabel('关键词')).toHaveValue('课');
  await page.getByRole('button', { name: '应用筛选' }).click();
  await expect(page.getByRole('article')).toHaveCount(1);
  await expect(page.getByRole('article', { name: '求助 Figma 原型入门' })).toBeVisible();
  await page.getByRole('button', { name: '清空筛选' }).click();
  await expect(page.getByRole('article')).toHaveCount(20);
});

test('空场景可退出，单分类和未知场景不产生无效入口或丢失供需', async ({ page }) => {
  await page.goto('/explore?scene=creative&category=运动');
  await expect(page.getByText(/没有符合条件的帖子/)).toBeVisible();
  await page.getByRole('button', { name: '全部场景' }).click();
  await expect(page.getByRole('article')).toHaveCount(2);
  await expect(page.getByRole('button', { name: '社团创作' })).toHaveCount(0);
  await page.goto('/explore?scene=other');
  await expect(page.getByRole('article')).toHaveCount(20);
  await expect(page.getByRole('button', { name: '全部场景' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  const scene = page.getByRole('button', { name: '期末备考' });
  const before = await scene.boundingBox();
  await scene.click();
  await expect(page.getByRole('article')).toHaveCount(4);
  expect((await scene.boundingBox())!.y).toBeCloseTo(before!.y, 0);
  await page.getByLabel('分类', { exact: true }).selectOption({ label: '运动' });
  await page.getByRole('button', { name: '应用筛选' }).click();
  await expect(page.getByRole('article')).toHaveCount(2);
  await expect(page).not.toHaveURL(/scene=/);
});

test('场景海报兼顾供需和分类，余下帖子不重复，列表滚动后缩略图可解码', async ({ page }) => {
  await page.goto('/explore?scene=creative');
  const posters = page.locator('.creative-feature-grid').getByRole('article');
  await expect(posters).toHaveCount(2);
  await expect(posters.first()).toContainText('校园摄影入门指导');
  await expect(posters.last()).toContainText('求助 Figma 原型入门');
  const label = posters.last().locator('.creative-flip-theme-display');
  const picture = posters.last().locator('.creative-flip-theme-image');
  for (const width of [320, 375, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    const lines = await label.evaluate(async (node) => {
      await document.fonts.ready;
      const range = document.createRange();
      const text = node.firstChild!;
      return Array.from(node.textContent!, (_, i) => {
        range.setStart(text, i);
        range.setEnd(text, i + 1);
        return range.getBoundingClientRect().top;
      });
    });
    expect(lines[0]).toBe(lines[1]);
    expect(lines[2]).toBe(lines[3]);
    const box = (await label.boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual((await picture.boundingBox())!.x);
  }
  const links = page.getByRole('article').getByRole('link', { name: '查看详情' });
  await expect(links).toHaveCount(6);
  const destinations = await links.evaluateAll((nodes) =>
    nodes.map((node) => node.getAttribute('href')),
  );
  expect(new Set(destinations).size).toBe(6);
  const thumbnails = page.locator('.creative-index-thumb img');
  await expect(thumbnails).toHaveCount(4);
  for (const image of await thumbnails.all()) {
    await image.scrollIntoViewIfNeeded();
    await image.evaluate((element: HTMLImageElement) => element.decode());
    expect(
      await image.evaluate((element: HTMLImageElement) => element.naturalWidth),
    ).toBeGreaterThan(0);
  }
});

test('预约待办按当前身份、实际角色、已评价记录筛选，只能从详情执行操作', async ({ page }) => {
  await page.goto('/bookings');
  const views = page.getByRole('navigation', { name: '预约视图' });
  await views.getByRole('link', { name: '待我回应' }).click();
  const rows = page.getByRole('main').getByRole('listitem');
  await expect(rows).toHaveCount(1);
  await expect(rows.getByRole('link')).toHaveAttribute('href', '/bookings/pending-offer');
  await page.getByLabel('演示身份').selectOption('demo-b');
  await expect(page.getByText('暂时没有需要你回应的预约。')).toBeVisible();
  await views.getByRole('link', { name: '待我确认' }).click();
  await expect(rows).toHaveCount(2);
  await expect(rows.getByRole('link').first()).toHaveAttribute('href', '/bookings/accepted-offer');
  await views.getByRole('link', { name: '待我评价' }).click();
  await expect(rows).toHaveCount(1);
  await expect(rows.getByRole('link')).toHaveAttribute('href', '/bookings/completed-need');
  await rows.getByRole('link').click();
  await expect(page.getByRole('heading', { name: '预约详情', exact: true })).toBeVisible();
  await page.goBack();
  await expect(views.getByRole('link', { name: '待我评价' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await page.getByLabel('演示身份').selectOption('demo-a');
  await expect(page.getByText('暂时没有需要你评价的预约。')).toBeVisible();
  await views.getByRole('link', { name: '全部预约' }).click();
  await expect(page.getByLabel('预约状态')).toBeVisible();
  await expect(rows).toHaveCount(5);
});

test('待我评价区分读取失败与未评价，成功提交后返回不再催评', async ({ page }) => {
  await page.addInitScript(() => {
    const original = window.fetch.bind(window);
    let failNext = true;
    window.fetch = async (input, init) => {
      const url = new URL(input instanceof Request ? input.url : String(input), location.href);
      if (
        failNext &&
        url.pathname === '/api/reviews' &&
        url.searchParams.get('listingId') === 'listing-python'
      ) {
        failNext = false;
        throw new TypeError('Injected review read failure');
      }
      return original(input, init);
    };
  });
  await page.goto('/bookings');
  await page.getByLabel('演示身份').selectOption('demo-b');
  await page.getByRole('link', { name: '待我评价' }).click();
  const retry = page.getByRole('alert');
  await expect(retry).toContainText('部分评价读取失败');
  const detail = page.getByRole('link', { name: '去评价' });
  await expect(detail).toHaveCount(0);
  await retry.getByRole('button', { name: '重试' }).click();
  await expect(detail).toHaveAttribute('href', '/bookings/completed-need');
  await detail.click();
  await page.getByRole('combobox', { name: '评分', exact: true }).selectOption('4');
  await page.getByRole('textbox', { name: '评价内容' }).fill('现在能独立分析报错信息了。');
  await page.getByRole('button', { name: '提交评价' }).click();
  await expect(page.getByRole('region', { name: '预约评价' })).toContainText('已评价');
  await page.goBack();
  await expect(page.getByText('暂时没有需要你评价的预约。')).toBeVisible();
  await expect(detail).toHaveCount(0);
});

test('页面分包读取失败保留导航，不自动刷新演示数据', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('article').first()).toBeVisible();
  const network = await page.context().newCDPSession(page);
  await network.send('Network.enable');
  await network.send('Network.setBlockedURLs', { urls: ['*/assets/listings-*.js'] });
  await page.getByRole('banner').getByRole('link', { name: '探索技能' }).click();
  await expect(page.getByRole('alert')).toContainText('刷新会恢复初始演示数据');
  await network.send('Network.setBlockedURLs', { urls: [] });
  await page.getByRole('banner').getByRole('link', { name: '我的预约' }).click();
  await expect(page.getByLabel('预约状态')).toBeVisible();
  await page.goBack();
  await page.getByRole('button', { name: '刷新页面' }).click();
  await expect(page.getByRole('article')).toHaveCount(20);
});
