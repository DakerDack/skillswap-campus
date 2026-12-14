import { expect, test } from '@playwright/test';

test('首页流程区仅链接到现有页面，发布与探索真实可操作且不复制帖子', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('article')).toHaveCount(2);
  const steps = page.getByRole('region', { name: '把供需，连成一次互助。' });
  for (const [label, destination] of [
    ['发布供需', '/publish'],
    ['探索供需', '/explore'],
    ['查看预约', '/bookings'],
  ]) {
    const link = steps.getByRole('link', { name: label, exact: true });
    await link.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(`${destination}$`));
    if (destination === '/publish')
      await expect(page.getByRole('form', { name: '帖子表单' })).toBeVisible();
    if (destination === '/explore') {
      await expect(page.getByRole('form', { name: '筛选帖子' })).toBeVisible();
      await expect(page.getByRole('article')).toHaveCount(20);
    }
    await page
      .getByRole('navigation', { name: '主导航' })
      .getByRole('link', { name: '首页', exact: true })
      .click();
    await expect(page.getByRole('article')).toHaveCount(2);
  }
});

test('真实3D翻转中途详情入口保持在纸面上方且可点击', async ({ page }) => {
  await page.goto('/explore');
  const card = page.getByRole('article', { name: '校园摄影入门指导', exact: true });
  await card.getByRole('button').click();
  await card.locator('.creative-flip-plane').evaluate((element) => {
    const animation = element.getAnimations()[0];
    if (!animation) throw new Error('应存在真实翻转动画');
    animation.pause();
    animation.currentTime = 110;
  });
  const detail = card.getByRole('link', { name: '查看详情' });
  await detail.scrollIntoViewIfNeeded();
  expect(
    await detail.evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      return [0.15, 0.5, 0.85].every((fraction) =>
        element.contains(
          document.elementFromPoint(
            bounds.left + bounds.width * fraction,
            bounds.top + bounds.height / 2,
          ),
        ),
      );
    }),
  ).toBe(true);
  await detail.click();
  await expect(page).toHaveURL(/\/listings\/listing-photo$/);
});
