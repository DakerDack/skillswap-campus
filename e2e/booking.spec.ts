import { expect, test, type Page } from '@playwright/test';

/** 生成浏览器本地时区的 datetime-local 值，避免硬编码日历日期。 */
function localInputIn(hours: number): string {
  const date = new Date(Date.now() + hours * 3_600_000);
  const pad = (value: number) => String(value).padStart(2, '0');
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hour = pad(date.getHours());
  const minute = pad(date.getMinutes());
  return `${date.getFullYear()}-${month}-${day}T${hour}:${minute}`;
}

async function switchIdentity(page: Page, userId: 'demo-a' | 'demo-b') {
  await page.getByRole('combobox', { name: '演示身份' }).selectOption(userId);
}

const statusText = (page: Page) => page.locator('.booking-actions .booking-details dd').first();

test('作者看到自己的帖子时没有预约申请区域', async ({ page }) => {
  await page.goto('/listings/listing-photo');
  await expect(page.getByRole('heading', { name: '技能信息详情' })).toBeVisible();
  await expect(page.getByRole('region', { name: '预约申请' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: '提交预约申请' })).toHaveCount(0);
});

test('申请者可以创建预约并看到待处理状态', async ({ page }) => {
  await page.goto('/listings/listing-photo');
  await switchIdentity(page, 'demo-b');

  await page.locator('input[type="datetime-local"]').fill(localInputIn(30));
  await page.getByLabel('留言（可选）').fill('希望学习构图和用光。');
  await page.getByRole('button', { name: '提交预约申请' }).click();

  await expect(page.getByText('预约申请已提交')).toBeVisible();
  await expect(page.getByText('待处理')).toBeVisible();
  await expect(page.getByRole('link', { name: '查看预约详情' })).toHaveAttribute(
    'href',
    /\/bookings\/booking-\d+/,
  );
});

test('待处理预约按身份显示不同操作', async ({ page }) => {
  await page.goto('/bookings/pending-offer');
  await expect(page.getByRole('button', { name: '接受预约' })).toBeVisible();
  await expect(page.getByRole('button', { name: '拒绝预约' })).toBeVisible();
  await expect(page.getByRole('button', { name: '取消预约' })).toHaveCount(0);

  await switchIdentity(page, 'demo-b');
  await expect(page.getByRole('button', { name: '取消预约' })).toBeVisible();
  await expect(page.getByRole('button', { name: '接受预约' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: '拒绝预约' })).toHaveCount(0);
});

test('作者接受后状态变为已接受且出现取消', async ({ page }) => {
  await page.goto('/bookings/pending-offer');
  await page.getByRole('button', { name: '接受预约' }).click();

  await expect(page.getByText('已接受预约。')).toBeVisible();
  await expect(statusText(page)).toHaveText('已接受');
  await expect(page.getByRole('button', { name: '取消预约' })).toBeVisible();
});

test('作者拒绝后进入终态且没有操作按钮', async ({ page }) => {
  await page.goto('/bookings/pending-offer');
  await page.getByRole('button', { name: '拒绝预约' }).click();

  await expect(page.getByText('已拒绝预约。')).toBeVisible();
  await expect(statusText(page)).toHaveText('已拒绝');
  await expect(page.locator('.booking-actions button')).toHaveCount(0);
});

test('申请者可以取消待处理预约', async ({ page }) => {
  await page.goto('/bookings/pending-offer');
  await switchIdentity(page, 'demo-b');
  await page.getByRole('button', { name: '取消预约' }).click();

  await expect(page.getByText('预约已取消。')).toBeVisible();
  await expect(statusText(page)).toHaveText('已取消');
});

test('接受时段冲突时显示失败反馈且保持待处理', async ({ page }) => {
  await page.goto('/listings/listing-photo');
  await switchIdentity(page, 'demo-b');

  // 与种子 accepted-offer（+48 小时）重叠，但开始时间不同，创建时应成功。
  await page.locator('input[type="datetime-local"]').fill(localInputIn(47.5));
  await page.getByRole('button', { name: '提交预约申请' }).click();

  const detailLink = page.getByRole('link', { name: '查看预约详情' });
  await expect(detailLink).toBeVisible();
  await detailLink.click();
  await expect(page.getByRole('heading', { name: '预约详情' })).toBeVisible();

  await switchIdentity(page, 'demo-a');
  await page.getByRole('button', { name: '接受预约' }).click();

  await expect(page.getByRole('alert')).toHaveText('提供者在此时段已有预约。');
  await expect(statusText(page)).toHaveText('待处理');
  await expect(page.locator('.booking-notice--ok')).toHaveCount(0);
});

test('不存在的预约显示错误', async ({ page }) => {
  await page.goto('/bookings/does-not-exist');
  await expect(page.getByRole('alert').getByText('预约不存在。', { exact: true })).toBeVisible();
});
