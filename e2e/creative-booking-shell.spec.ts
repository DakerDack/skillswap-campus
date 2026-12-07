import { expect, test } from '@playwright/test';

test('预约两条现有路由在五种宽度共享品牌壳，入口可见且没有横向溢出', async ({ page }) => {
  for (const width of [1440, 1280, 768, 375, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const [path, heading] of [
      ['/bookings', '我的预约'],
      ['/bookings/accepted-offer', '预约详情'],
    ]) {
      await page.goto(path);
      await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
      await expect(page.locator('.site-shell')).toHaveClass(/creative-preview/);
      const header = page.getByRole('banner');
      await expect(header.getByRole('link', { name: 'SkillSwap Campus 首页' })).toBeVisible();
      const headerBounds = await header.boundingBox();
      const contentBounds = await page.locator('main > section').boundingBox();
      expect(contentBounds!.y - headerBounds!.y - headerBounds!.height).toBeGreaterThanOrEqual(24);
      const navigation = page.getByRole('navigation', { name: '主导航' });
      await expect(navigation.getByRole('link')).toHaveCount(5);
      await expect(navigation.getByRole('link', { name: '我的预约', exact: true })).toHaveAttribute(
        'aria-current',
        'page',
      );
      for (const link of await navigation.getByRole('link').all()) {
        await expect(link).toBeVisible();
        if (width <= 375) {
          const bounds = await link.boundingBox();
          expect(bounds!.height).toBeGreaterThanOrEqual(44);
          expect(bounds!.width).toBeGreaterThanOrEqual(44);
        }
      }
      const footer = page.getByRole('contentinfo');
      await expect(footer).toContainText('CAMPUS CREATIVE EDITION');
      await expect(footer).toContainText('刷新后恢复初始数据');
      await expect(footer).not.toContainText('当前仅为项目骨架');
      await expect(
        footer.getByRole('navigation', { name: '页脚导航' }).getByRole('link'),
      ).toHaveCount(3);
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        .toBe(true);
    }
  }
});

test('预约壳保留身份、键盘往返及深层刷新，主题匹配不扩散到未知路径', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/explore');
  const identity = page.getByRole('combobox', { name: '演示身份' });
  await identity.selectOption('demo-b');
  const nav = page.getByRole('navigation', { name: '主导航' });
  const bookings = nav.getByRole('link', { name: '我的预约', exact: true });
  await nav.getByRole('link', { name: '发布需求', exact: true }).focus();
  await page.keyboard.press('Tab');
  await expect(bookings).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/bookings$/);
  await expect(page.locator('.site-shell')).toHaveClass(/creative-preview/);
  await expect(identity).toHaveValue('demo-b');
  const booking = await page.evaluate(async () => {
    const response = await fetch('/api/bookings/accepted-offer', {
      headers: { 'X-Demo-User': 'demo-b' },
    });
    return response.json();
  });
  expect(booking).toMatchObject({
    ok: true,
    data: { status: 'ACCEPTED', providerId: 'demo-a', consumerId: 'demo-b' },
  });
  await page.getByRole('contentinfo').getByRole('link', { name: '继续探索' }).click();
  await expect(page).toHaveURL(/\/explore$/);
  await expect(identity).toHaveValue('demo-b');

  await page.goto('/bookings/accepted-offer');
  await expect(page.getByRole('heading', { name: '预约详情', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: '预约详情', exact: true })).toBeVisible();
  await expect(page.locator('.site-shell')).toHaveClass(/creative-preview/);
  await page.goto('/bookings/');
  await expect(page.getByRole('heading', { name: '我的预约', exact: true })).toBeVisible();
  await expect(page.locator('.site-shell')).toHaveClass(/creative-preview/);
  await page.goto('/bookings/accepted-offer/extra');
  await expect(page.getByRole('heading', { name: '404 · 页面不存在', exact: true })).toBeVisible();
  await expect(page.locator('.site-shell')).not.toHaveClass(/creative-preview/);
});
