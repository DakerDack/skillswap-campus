import { fillCategory } from './category-helpers';
import { expect, test } from '@playwright/test';

test('A延伸页面在320/375px入口可触达，个人发布与C历史各自独立', async ({ page }) => {
  for (const width of [320, 375]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/publish', '/listings/listing-photo', '/profile']) {
      await page.goto(path);
      await expect(
        page.getByRole('banner').getByRole('link', { name: 'SkillSwap Campus 首页' }),
      ).toBeVisible();
      if (path === '/listings/listing-photo')
        await expect(
          page.getByRole('heading', { name: '校园摄影入门指导', exact: true }),
        ).toBeVisible();
      if (path === '/profile') {
        const own = page.getByRole('region', { name: '我的发布' });
        await expect(own.getByRole('article')).toHaveCount(10);
        await expect(page.getByRole('region', { name: '互助历史' })).toHaveCount(1);
        await expect(own.getByRole('region', { name: '互助历史' })).toHaveCount(0);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
      if (path === '/publish') {
        const submit = page.getByRole('button', { name: '发布帖子', exact: true });
        await submit.scrollIntoViewIfNeeded();
        const bounds = (await submit.boundingBox())!;
        expect(bounds.width).toBeGreaterThanOrEqual(44);
        expect(bounds.height).toBeGreaterThanOrEqual(44);
        expect(bounds.x).toBeGreaterThanOrEqual(0);
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
      }
    }
  }
});

test('空白提交聚焦摘要，键盘错误链接进入对应字段且不发送POST', async ({ page }) => {
  let posts = 0;
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === '/api/listings' && request.method() === 'POST') posts++;
  });
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/publish');
  const form = page.getByRole('form', { name: '帖子表单' });
  await form.getByRole('button', { name: '发布帖子', exact: true }).click();
  const summary = form.getByRole('alert');
  await expect(summary).toBeFocused();
  await summary.getByRole('link').first().focus();
  await page.keyboard.press('Enter');
  const title = form.getByLabel(/^标题/);
  await expect(title).toBeFocused();
  await expect(title).toHaveAttribute('aria-invalid', 'true');
  await expect(title).toHaveAccessibleDescription('请输入标题，不能只有空白。');
  const bounds = (await title.boundingBox())!;
  expect(bounds.y).toBeGreaterThanOrEqual(0);
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(900);
  expect(posts).toBe(0);
});

test('编辑取消保留API原值并返焦，非作者详情仍挂载唯一B申请入口', async ({ page }) => {
  await page.goto('/listings/listing-photo');
  await expect(page.getByRole('heading', { name: '校园摄影入门指导', exact: true })).toBeVisible();
  const readListing = () =>
    page.evaluate(async () =>
      (await fetch('/api/listings/listing-photo', { headers: { 'X-Demo-User': 'demo-a' } })).json(),
    );
  const before = await readListing();
  await page.getByRole('button', { name: '编辑帖子', exact: true }).click();
  const form = page.getByRole('form', { name: '帖子表单' });
  await expect(form.getByRole('combobox', { name: '帖子类型', exact: true })).toHaveCount(0);
  await form.getByLabel(/^标题/).fill('尚未保存的修改');
  await form.getByRole('button', { name: '取消编辑', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(form).toHaveCount(0);
  await expect(page.getByRole('button', { name: '编辑帖子', exact: true })).toBeFocused();
  expect(await readListing()).toEqual(before);
  await expect(page.getByRole('region', { name: '预约申请' })).toHaveCount(0);
  await page.getByRole('combobox', { name: '演示身份' }).selectOption('demo-b');
  await expect(page.getByRole('region', { name: '预约申请' })).toHaveCount(1);
  await expect(page.getByRole('region', { name: '预约申请' })).toBeVisible();
});

test('320px原生类型选择与圆形提交支持键盘发布need', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/publish');
  const form = page.getByRole('form', { name: '帖子表单' });
  const kind = form.getByLabel('帖子类型', { exact: true });
  await kind.focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await expect(kind).toHaveValue('need');
  await form.getByLabel(/^标题/).fill('窄屏键盘口语互助');
  await fillCategory(form, '语言');
  const description = form.getByLabel(/^详细说明/);
  await description.fill('通过真实表单检查窄屏键盘操作。');
  await description.press('Tab');
  await expect(form.getByRole('button', { name: '发布帖子', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/listings\/[^/]+$/);
  await expect(page.getByRole('heading', { name: '窄屏键盘口语互助', exact: true })).toBeVisible();
  await expect(page.getByRole('article')).toContainText('寻求帮助');
  await expect(page.getByRole('status')).toContainText('帖子发布成功');
});
