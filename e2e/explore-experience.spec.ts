import { expect, test } from '@playwright/test';

test('分类选择器支持键盘、自定义和清空，草稿选择不提前改变结果', async ({ page }) => {
  await page.goto('/explore');
  const form = page.getByRole('form', { name: '筛选帖子' });
  const category = form.getByLabel('分类', { exact: true });
  await expect(category).toHaveJSProperty('tagName', 'SELECT');
  await expect(page.getByRole('article')).toHaveCount(20);
  await category.focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(category).toHaveValue('摄影');
  await expect(form.getByRole('status')).toContainText('条件待应用');
  await expect(page.getByRole('article')).toHaveCount(20);
  await form.getByRole('button', { name: '应用筛选' }).click();
  await expect(page.getByRole('article')).toHaveCount(2);
  await category.selectOption('__custom__');
  const custom = form.getByRole('textbox', { name: '自定义分类', exact: true });
  await expect(custom).toBeFocused();
  await custom.fill('天文观测');
  await custom.press('Enter');
  await expect(page.getByRole('article')).toHaveCount(0);
  await expect(page).toHaveURL(/category=/);
  await form.getByRole('button', { name: '清空筛选' }).click();
  await expect(category).toHaveValue('');
  await expect(custom).toHaveCount(0);
  await expect(page.getByRole('article')).toHaveCount(20);
  await page.addStyleTag({ content: '.creative-preview select { appearance: auto !important; }' });
  await category.focus();
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowDown');
  await expect(category).toHaveValue('摄影');
});

test('筛选网址可直接打开和刷新，详情返回恢复筛选、滚动与入口焦点', async ({ page }) => {
  await page.goto('/explore?category=%E9%9F%B3%E4%B9%90&kind=offer&q=%E5%90%89%E4%BB%96');
  await expect(page.getByRole('article')).toHaveCount(1);
  await expect(page.getByRole('article', { name: '吉他基础和弦与节奏' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('article')).toHaveCount(1);
  const form = page.getByRole('form', { name: '筛选帖子' });
  await expect(form.getByLabel('分类', { exact: true })).toHaveValue('音乐');
  await expect(form.getByLabel('关键词')).toHaveValue('吉他');
  await form.getByRole('button', { name: '清空筛选' }).click();
  await form.getByLabel('供需类型').selectOption('need');
  await form.getByRole('button', { name: '应用筛选' }).click();
  await expect(page.getByRole('article')).toHaveCount(10);
  await page.goBack();
  await expect(page.getByRole('article')).toHaveCount(20);
  await expect(form.getByLabel('供需类型')).toHaveValue('');
  await page.goForward();
  await expect(page.getByRole('article')).toHaveCount(10);
  await expect(form.getByLabel('供需类型')).toHaveValue('need');
  await page.evaluate(() => document.fonts.ready);
  const link = page
    .getByRole('article', { name: '想学习宿舍桌面收纳', exact: true })
    .getByRole('link', { name: '查看详情' });
  await link.focus();
  const scrollY = await page.evaluate(() => window.scrollY);
  expect(scrollY).toBeGreaterThan(300);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/listings\/listing-dorm-organization$/);
  await page.goBack();
  await expect(page.getByRole('article')).toHaveCount(10);
  await expect(link).toBeFocused();
  await expect
    .poll(() => page.evaluate((previous) => Math.abs(window.scrollY - previous), scrollY))
    .toBeLessThan(3);
  await link.click();
  await page.getByRole('link', { name: '返回探索', exact: true }).click();
  await expect(page).toHaveURL(/\/explore\?kind=need$/);
  await expect(page.getByRole('article')).toHaveCount(10);
  await expect(link).toBeFocused();
  await expect
    .poll(() => page.evaluate((previous) => Math.abs(window.scrollY - previous), scrollY))
    .toBeLessThan(3);
});

test('八个新增类别的图片主题跟随真实分类，紧凑列表使用轻量封面且没有重复帖子', async ({ page }) => {
  await page.goto('/explore');
  await expect(page.getByRole('article')).toHaveCount(20);
  await expect(page.locator('.creative-index-thumb')).toHaveCount(18);
  const designThumbnail = page
    .getByRole('article', { name: '社团海报排版与配色', exact: true })
    .locator('.creative-index-thumb img');
  await designThumbnail.scrollIntoViewIfNeeded();
  await expect(designThumbnail).toHaveJSProperty('naturalWidth', 320);
  await expect(designThumbnail).toHaveJSProperty(
    'currentSrc',
    new URL('/creative/category-themes/design-thumb.webp', page.url()).href,
  );
  const form = page.getByRole('form', { name: '筛选帖子' });
  for (const [category, art] of [
    ['视觉设计', 'design'],
    ['语言交流', 'language'],
    ['音乐', 'music'],
    ['运动', 'sports'],
    ['办公效率', 'office'],
    ['学习方法', 'study'],
    ['手作', 'craft'],
    ['生活技能', 'life'],
  ]) {
    await form.getByLabel('分类', { exact: true }).selectOption(category);
    await form.getByRole('button', { name: '应用筛选' }).click();
    await expect(page.getByRole('article')).toHaveCount(2);
    for (const card of await page.getByRole('article').all()) {
      await expect(card).toHaveAttribute('data-art', art);
      const image = card.locator('img');
      await expect(image).toHaveCount(1);
      await expect(image).toHaveAttribute('src', `/creative/category-themes/${art}.png`);
      await expect
        .poll(() =>
          image.evaluate(
            (el) => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0,
          ),
        )
        .toBe(true);
    }
  }
});
