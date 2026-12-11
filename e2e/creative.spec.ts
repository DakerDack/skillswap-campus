import { expect, test } from '@playwright/test';

for (const width of [1440, 1280, 768, 375, 320]) {
  for (const path of ['/', '/explore']) {
    test(`Creative样板 ${path} 在 ${width}px 无横向溢出且真实入口可用`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(path);
      await page.getByRole('article', { name: '校园摄影入门指导' }).waitFor();
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      ).toBe(true);
      await expect(page.getByRole('navigation', { name: '主导航' })).toBeVisible();
      if (path === '/') {
        await expect(
          page.locator('.creative-home-actions').getByRole('link', { name: '探索技能' }),
        ).toHaveAttribute('href', '/explore');
        await expect(
          page.locator('.creative-home-actions').getByRole('link', { name: '发布需求' }),
        ).toHaveAttribute('href', '/publish');
      } else {
        await expect(page.getByRole('article')).toHaveCount(20);
        await expect(page.getByRole('form', { name: '筛选帖子' })).toBeVisible();
      }
    });
  }
}

test('Creative翻转可由键盘双向触发，详情入口始终可见', async ({ page }) => {
  await page.goto('/explore');
  const card = page.getByRole('article', { name: '校园摄影入门指导' });
  const flip = card.getByRole('button', { name: /翻转卡片/ });
  await flip.focus();
  await page.keyboard.press('Enter');
  const back = card.getByRole('button', { name: /返回正面/ });
  await expect(back).toHaveAttribute('aria-pressed', 'true');
  await expect(back).toHaveAccessibleDescription('帮助零基础同学掌握基本构图与拍摄技巧。');
  await expect(card.getByRole('link', { name: '查看详情' })).toBeVisible();
  await expect(card.locator('.creative-flip-back')).toContainText(
    '帮助零基础同学掌握基本构图与拍摄技巧。',
  );
  await page.keyboard.press('Space');
  await expect(flip).toHaveAttribute('aria-pressed', 'false');
});

test('Creative reduced-motion下取消3D过渡但翻转与筛选可用', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/explore');
  const card = page.getByRole('article', { name: '校园摄影入门指导' });
  await card.getByRole('button', { name: /翻转卡片/ }).click();
  await expect(card.getByRole('button', { name: /返回正面/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(card.locator('.creative-flip-plane')).toHaveCSS('transition-duration', '0s');
  await expect(card.locator('.creative-flip-plane')).toHaveCSS('transform', 'none');
  await page.getByRole('form', { name: '筛选帖子' }).getByLabel('关键词').fill('PYTHON');
  await page.getByRole('button', { name: '应用筛选' }).click();
  await expect(page.getByRole('article')).toHaveCount(1);
  await expect(page.getByRole('article', { name: '希望学习 Python 入门' })).toBeVisible();
});

test('Creative触屏翻转可返回，首页CTA真实导航', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  await page.goto('/');
  const card = page.getByRole('article', { name: '校园摄影入门指导' });
  await card.getByRole('button', { name: /翻转卡片/ }).tap();
  await card.getByRole('button', { name: /返回正面/ }).tap();
  await expect(card.getByRole('button', { name: /翻转卡片/ })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await page.locator('.creative-home-actions').getByRole('link', { name: '探索技能' }).tap();
  await expect(page).toHaveURL(/\/explore$/);
  await context.close();
});

test('两张实卡独立翻转且不重复索引，背面可直接进入真实详情', async ({ page }) => {
  await page.goto('/explore');
  const photo = page.getByRole('article', { name: '校园摄影入门指导' });
  const code = page.getByRole('article', { name: '希望学习 Python 入门' });
  await code.getByRole('button', { name: /翻转卡片/ }).click();
  await expect(code.getByRole('button', { name: /返回正面/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(photo.getByRole('button', { name: /翻转卡片/ })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await expect(code.locator('.creative-flip-back')).toContainText(
    '希望有人指导基础语法和第一个小项目。',
  );
  await expect(code.locator('.creative-flip-back')).toContainText('发布者 / 演示用户乙');
  await expect(page.getByRole('region', { name: '更多供需' }).getByRole('article')).toHaveCount(18);
  await expect(page.getByRole('link', { name: '查看详情' })).toHaveCount(20);
  await code.getByRole('link', { name: '查看详情' }).click();
  await expect(page).toHaveURL(/\/listings\/listing-python$/);
  await expect(
    page.getByRole('heading', { name: '希望学习 Python 入门', exact: true }),
  ).toBeVisible();
});
