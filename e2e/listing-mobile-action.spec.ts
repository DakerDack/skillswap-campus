import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 375, height: 700 }, isMobile: true, hasTouch: true });

test('从长列表进入求助详情，手机快捷入口只定位原预约表单，返回保持浏览位置', async ({ page }) => {
  await page.goto('/explore?kind=need');
  const detail = page
    .getByRole('article', { name: '求助钩针基础针法' })
    .getByRole('link', { name: '查看详情' });
  await detail.scrollIntoViewIfNeeded();
  const previous = await page.evaluate(() => scrollY);
  expect(previous).toBeGreaterThan(700);
  await detail.tap();
  const request = page.getByRole('region', { name: '预约申请' });
  const time = request.getByLabel('预约时间');
  await expect(time).toBeVisible();
  await expect(page.getByRole('heading', { name: '求助钩针基础针法' })).toBeInViewport();
  await expect(time).not.toBeInViewport();
  const jump = page.getByRole('button', { name: '约时间帮忙' });
  await expect(jump).toBeInViewport();
  await page.setViewportSize({ width: 375, height: 420 });
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.getByRole('contentinfo')).toBeInViewport();
  await expect(jump).toBeHidden();
  await page.setViewportSize({ width: 375, height: 700 });
  await page.evaluate(() => scrollTo(0, 0));
  await expect(jump).toBeInViewport();
  const box = await jump.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(44);
  expect(box!.y + box!.height).toBeLessThanOrEqual(700);
  await jump.tap();
  await expect(time).toBeFocused();
  await expect(time).toBeInViewport();
  await expect(jump).toBeHidden();
  await expect(request.getByRole('alert')).toHaveCount(0);
  await expect(request.getByText('预约申请已提交')).toHaveCount(0);
  await page.getByRole('contentinfo').scrollIntoViewIfNeeded();
  await expect(jump).toBeHidden();
  await page.goBack();
  await expect(detail).toBeFocused();
  await expect.poll(() => page.evaluate((y) => Math.abs(y - scrollY), previous)).toBeLessThan(3);
});

test('作者反馈贴近操作，快捷入口随权限、屏宽和预约结果更新', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 660 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/listings/listing-photo');
  const article = page.getByRole('article');
  await article.getByRole('button', { name: '下架帖子' }).tap();
  await expect(article.getByRole('status')).toContainText('帖子已下架');
  await expect(article.getByRole('status')).toBeInViewport({ ratio: 1 });
  const jump = page.getByRole('button', { name: '约时间学习' });
  await expect(jump).toHaveCount(0);
  await article.getByRole('button', { name: '上架帖子' }).tap();
  await expect(article.getByRole('status')).toContainText('帖子已上架');
  await expect(jump).toHaveCount(0);
  const identity = page.getByLabel('演示身份');
  await identity.scrollIntoViewIfNeeded();
  await identity.selectOption('demo-b');
  await expect(jump).toBeInViewport();
  await page.setViewportSize({ width: 1280, height: 660 });
  await expect(jump).toBeHidden();
  await page.setViewportSize({ width: 320, height: 660 });
  await jump.focus();
  await page.keyboard.press('Enter');
  const request = page.getByRole('region', { name: '预约申请' });
  const time = request.getByLabel('预约时间');
  await expect(time).toBeFocused();
  await expect(time).toBeInViewport();
  await time.fill('2099-02-01T09:30');
  await request.getByRole('button', { name: '提交预约申请' }).tap();
  await expect(request.getByRole('link', { name: '查看预约详情' })).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(jump).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
