import { expect, test } from '@playwright/test';

test('工具栏真实下拉选项和待应用反馈保持筛选边界，Escape不修改选择', async ({ page }) => {
  await page.goto('/explore');
  await expect(page.getByRole('article')).toHaveCount(20);
  const form = page.getByRole('form', { name: '筛选帖子' });
  const kind = form.getByLabel('供需类型', { exact: true });
  await expect(form.getByRole('status')).toHaveText(/浏览全部供需/);
  await kind.click();
  await page.getByRole('option', { name: '提供技能', exact: true }).click();
  await expect(kind).toHaveValue('offer');
  await expect(form.getByRole('status')).toHaveText(/条件待应用/);
  await expect(page.getByRole('article')).toHaveCount(20);
  await kind.click();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Escape');
  await expect(kind).toHaveValue('offer');
  await form.getByRole('button', { name: '应用筛选', exact: true }).click();
  await expect(form.getByRole('status')).toHaveText(/筛选已应用/);
  await expect(form.getByRole('group', { name: '当前已应用条件' })).toHaveText('提供技能');
  await expect(page.getByRole('article')).toHaveCount(10);
  await expect(page.getByRole('article', { name: '校园摄影入门指导' })).toBeVisible();
  await form.getByRole('button', { name: '清空筛选' }).click();
  await expect(form.getByRole('status')).toHaveText(/浏览全部供需/);
  await expect(kind).toHaveValue('');
  await expect(page.getByRole('article')).toHaveCount(20);
  await form.getByLabel('关键词', { exact: true }).fill('Python');
  await expect(form.getByRole('status')).toHaveText(/条件待应用/);
  await page.keyboard.press('Enter');
  await expect(form.getByRole('status')).toHaveText(/筛选已应用/);
  await expect(form.getByRole('group', { name: '当前已应用条件' })).toContainText(
    '关键词 / Python',
  );
  await expect(page.getByRole('article')).toHaveCount(1);
  await expect(page.getByRole('article', { name: '希望学习 Python 入门' })).toBeVisible();
});

test('原生select回退保留键盘筛选，减少动态时控件无位移动画', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/explore');
  await page.addStyleTag({
    content:
      '.creative-preview select, .creative-preview select::picker(select) { appearance: auto !important; }',
  });
  const form = page.getByRole('form', { name: '筛选帖子' });
  const kind = form.getByLabel('供需类型', { exact: true });
  await kind.focus();
  await page.keyboard.press('ArrowDown');
  await expect(kind).toHaveValue('offer');
  expect(
    await kind.evaluate((element) => getComputedStyle(element, '::picker-icon').transitionDuration),
  ).toBe('0s');
  await form.getByRole('button', { name: '应用筛选' }).click();
  await expect(page.getByRole('article')).toHaveCount(10);
  await expect(form.getByRole('status')).toHaveText(/筛选已应用/);
  const clear = form.getByRole('button', { name: '清空筛选' });
  await clear.hover();
  await expect(clear).toHaveCSS('transform', 'none');
  await expect(clear.locator('.creative-reset-icon')).toHaveCSS('transform', 'none');
  const detail = page
    .getByRole('article', { name: '校园摄影入门指导', exact: true })
    .getByRole('link', { name: '查看详情' });
  await detail.hover();
  await expect(detail.locator('span')).toHaveCSS('transform', 'none');
  await expect(detail).toHaveCSS('transition-duration', '0s');
  await detail.click();
  await expect(page).toHaveURL(/\/listings\/listing-photo$/);
});
