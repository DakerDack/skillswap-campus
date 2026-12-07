import { expect, test } from '@playwright/test';

const links = ['首页', '探索技能', '发布需求', '我的预约', '个人中心'];

for (const width of [375, 320]) {
  for (const path of ['/', '/publish']) {
    test(`移动主导航 ${path} 在 ${width}px 常显两行，入口与身份选择不重叠`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const navigation = page.getByRole('navigation', { name: '主导航' });
      await expect(navigation.getByRole('link')).toHaveCount(5);
      for (const label of links) {
        const link = navigation.getByRole('link', { name: label, exact: true });
        await expect(link).toBeVisible();
        const bounds = await link.boundingBox();
        expect(bounds).not.toBeNull();
        expect(bounds!.width).toBeGreaterThanOrEqual(44);
        expect(bounds!.height).toBeGreaterThanOrEqual(44);
        expect(bounds!.x).toBeGreaterThanOrEqual(0);
        expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
      }
      const rows = await navigation
        .getByRole('link')
        .evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().top));
      expect(Math.max(...rows.slice(0, 3)) - Math.min(...rows.slice(0, 3))).toBeLessThan(1);
      expect(Math.abs(rows[3] - rows[4])).toBeLessThan(1);
      expect(rows[3] - rows[0]).toBeGreaterThanOrEqual(44);
      const header = page.getByRole('banner');
      const brand = await header.locator('.brand, .creative-wordmark').boundingBox();
      const user = await header.getByRole('combobox', { name: '演示身份' }).boundingBox();
      expect(brand).not.toBeNull();
      expect(user).not.toBeNull();
      expect(brand!.x + brand!.width).toBeLessThanOrEqual(user!.x);
      expect(user!.width).toBeGreaterThanOrEqual(44);
      expect(user!.height).toBeGreaterThanOrEqual(44);
      expect(
        await header
          .locator('.brand, .creative-wordmark')
          .evaluate((element) => element.scrollWidth <= element.clientWidth + 1),
      ).toBe(true);
    });
  }

  test(`移动主导航 ${width}px 可用Tab和Enter跨主题往返，无隐藏入口`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const navigation = page.getByRole('navigation', { name: '主导航' });
    await navigation.getByRole('link', { name: '首页', exact: true }).focus();
    await page.keyboard.press('Tab');
    await expect(navigation.getByRole('link', { name: '探索技能', exact: true })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/explore$/);
    await page.keyboard.press('Tab');
    await expect(navigation.getByRole('link', { name: '发布需求', exact: true })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/publish$/);
    await expect(page.getByRole('form', { name: '帖子表单' })).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(navigation.getByRole('link', { name: '我的预约', exact: true })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/bookings$/);
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Shift+Tab');
    await expect(navigation.getByRole('link', { name: '探索技能', exact: true })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/explore$/);
    await expect(navigation.getByRole('link', { name: '探索技能', exact: true })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  test(`移动主导航 ${width}px 触屏访问与详情回退后仍可操作`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      hasTouch: true,
      isMobile: true,
    });
    try {
      const page = await context.newPage();
      await page.goto('/');
      const navigation = page.getByRole('navigation', { name: '主导航' });
      await navigation.getByRole('link', { name: '个人中心', exact: true }).tap();
      await expect(page.getByRole('heading', { name: '个人中心', exact: true })).toBeVisible();
      await navigation.getByRole('link', { name: '探索技能', exact: true }).tap();
      await page
        .getByRole('article', { name: '校园摄影入门指导' })
        .getByRole('link', { name: '查看详情', exact: true })
        .tap();
      await expect(page).toHaveURL(/\/listings\/listing-photo$/);
      await navigation.getByRole('link', { name: '首页', exact: true }).tap();
      await expect(page).toHaveURL(/\/$/);
      await page.goBack();
      await expect(page).toHaveURL(/\/listings\/listing-photo$/);
      await navigation.getByRole('link', { name: '发布需求', exact: true }).tap();
      await expect(page.getByRole('form', { name: '帖子表单' })).toBeVisible();
    } finally {
      await context.close();
    }
  });
}

for (const width of [1440, 1280]) {
  test(`桌面主导航 ${width}px 保持原横向排列`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const navigation = page.getByRole('navigation', { name: '主导航' });
    await expect(navigation.getByRole('link')).toHaveCount(5);
    const rows = await navigation
      .getByRole('link')
      .evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().top));
    expect(Math.max(...rows) - Math.min(...rows)).toBeLessThan(1);
    for (const label of links)
      await expect(navigation.getByRole('link', { name: label, exact: true })).toBeVisible();
  });
}
