import { fillCategory } from './category-helpers';
import { expect, test } from '@playwright/test';

test('十类校园技能各有供给与求助，分类和类型组合筛选准确且不重复', async ({ page }) => {
  await page.goto('/explore');
  await expect(page.getByRole('article')).toHaveCount(20);
  const listings = await page.evaluate(async () =>
    (await fetch('/api/listings', { headers: { 'X-Demo-User': 'demo-a' } })).json(),
  );
  expect(listings.ok).toBe(true);
  const categories = [
    '摄影',
    '编程',
    '视觉设计',
    '语言交流',
    '音乐',
    '运动',
    '办公效率',
    '学习方法',
    '手作',
    '生活技能',
  ];
  expect(
    [...new Set(listings.data.map((item: { category: string }) => item.category))].sort(),
  ).toEqual([...categories].sort());
  expect(new Set(listings.data.map((item: { id: string }) => item.id)).size).toBe(20);
  const form = page.getByRole('form', { name: '筛选帖子' });
  const category = form.getByLabel('分类', { exact: true });
  await expect(category).toHaveJSProperty('tagName', 'SELECT');
  const choices = category.locator('option');
  expect(
    await choices.evaluateAll((options) =>
      options.map((option) => (option as HTMLOptionElement).value),
    ),
  ).toEqual(['', ...categories, '__custom__']);
  for (const name of categories) {
    await category.selectOption(name);
    await form.getByLabel('供需类型').selectOption('');
    await form.getByRole('button', { name: '应用筛选' }).click();
    await expect(page.getByRole('article')).toHaveCount(2);
    for (const kind of ['offer', 'need']) {
      const expected = listings.data.filter(
        (item: { category: string; kind: string }) => item.category === name && item.kind === kind,
      );
      expect(expected).toHaveLength(1);
      await form.getByLabel('供需类型').selectOption(kind);
      await form.getByRole('button', { name: '应用筛选' }).click();
      await expect(page.getByRole('article')).toHaveCount(1);
      const card = page.getByRole('article', { name: expected[0].title, exact: true });
      await expect(card).toBeVisible();
      await expect(card.getByRole('link', { name: '查看详情' })).toHaveAttribute(
        'href',
        `/listings/${expected[0].id}`,
      );
      const artwork = {
        摄影: 'photo',
        编程: 'code',
        视觉设计: 'design',
        语言交流: 'language',
        音乐: 'music',
        运动: 'sports',
        办公效率: 'office',
        学习方法: 'study',
        手作: 'craft',
        生活技能: 'life',
      }[name];
      await expect(card).toHaveAttribute('data-art', artwork!);
      await expect(card.locator('img')).toHaveCount(1);
    }
  }
});

test.describe('手机分类', () => {
  test.use({ viewport: { width: 375, height: 900 }, isMobile: true, hasTouch: true });
  test('发布和编辑保留自定义分类，精确筛选及未知类别封面跟随最新数据', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await page.goto('/publish');
    const form = page.getByRole('form', { name: '帖子表单' });
    const category = form.getByLabel(/^分类/);
    await expect(category).toHaveJSProperty('tagName', 'SELECT');
    await form.getByLabel('帖子类型', { exact: true }).selectOption('need');
    await form.getByLabel(/^标题/).fill('一起学习观星入门');
    await fillCategory(form, '天文观测');
    await form.getByLabel(/^详细说明/).fill('希望学习辨认常见星座与记录观测笔记。');
    await form.getByRole('button', { name: '发布帖子', exact: true }).click();
    await expect(page).toHaveURL(/\/listings\/[^/]+$/);
    const id = page.url().split('/').pop();
    await expect(page.getByRole('article')).toContainText('天文观测');
    await expect(page.locator('.creative-listing-art')).toHaveAttribute('data-art', 'type');
    await expect(page.locator('.creative-listing-art img')).toHaveCount(0);
    await page.getByRole('button', { name: '编辑帖子', exact: true }).click();
    await fillCategory(form, '学习方法');
    await form.getByRole('button', { name: '保存修改', exact: true }).click();
    await expect(form).toHaveCount(0);
    await page
      .getByRole('navigation', { name: '主导航' })
      .getByRole('link', { name: '探索技能' })
      .click();
    const filters = page.getByRole('form', { name: '筛选帖子' });
    await filters.getByLabel('关键词').fill('观星');
    await fillCategory(filters, '学习方法');
    await filters.getByRole('button', { name: '应用筛选' }).click();
    await expect(page.getByRole('article')).toHaveCount(1);
    const card = page.getByRole('article', { name: '一起学习观星入门' });
    await expect(card).toHaveAttribute('data-art', 'study');
    await card.getByRole('button', { name: /翻转卡片/ }).tap();
    await expect(card.getByRole('button', { name: /返回正面/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(card.getByRole('link', { name: '查看详情' })).toHaveAttribute(
      'href',
      `/listings/${id}`,
    );
    await fillCategory(filters, '学习');
    await filters.getByRole('button', { name: '应用筛选' }).click();
    await expect(page.getByRole('article')).toHaveCount(0);
  });
});
