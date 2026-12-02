import { expect, test } from '@playwright/test';

test('骨架：首页及主要路由可打开', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /让校园里的技能/ })).toBeVisible();
  await page.getByRole('link', { name: '探索技能' }).click();
  await expect(page.getByRole('heading', { name: '探索技能' })).toBeVisible();
});

test('骨架：可切换演示身份', async ({ page }) => {
  await page.goto('/');
  const user = page.getByRole('combobox', { name: '演示身份' });
  await user.selectOption('demo-b');
  await expect(user).toHaveValue('demo-b');
});

test.skip('业务流程 A：技能提供 → 预约 → 接受 → 完成 → 评价', async () => {
  // 三人集成后补齐真实交互断言。未开发前不能虚报通过。
});

test.skip('业务流程 B：发布求助 → 回应 → 预约 → 完成 → 评价', async () => {
  // 三人集成后补齐真实交互断言。未开发前不能虚报通过。
});
