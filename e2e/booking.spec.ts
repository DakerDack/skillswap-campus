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

const bookingInfo = (page: Page) => page.getByRole('region', { name: '预约信息' });
const bookingActions = (page: Page) => page.getByRole('region', { name: '预约响应' });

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
  const actions = bookingActions(page);
  await expect(actions.getByRole('button', { name: '接受预约' })).toBeVisible();
  await expect(actions.getByRole('button', { name: '拒绝预约' })).toBeVisible();
  await expect(actions.getByRole('button', { name: '取消预约' })).toHaveCount(0);

  await switchIdentity(page, 'demo-b');
  await expect(actions.getByRole('button', { name: '取消预约' })).toBeVisible();
  await expect(actions.getByRole('button', { name: '接受预约' })).toHaveCount(0);
  await expect(actions.getByRole('button', { name: '拒绝预约' })).toHaveCount(0);
});

test('作者接受后状态变为已接受且出现取消', async ({ page }) => {
  await page.goto('/bookings/pending-offer');
  const actions = bookingActions(page);
  await actions.getByRole('button', { name: '接受预约' }).click();

  await expect(actions.getByRole('status')).toContainText('已接受预约。');
  await expect(bookingInfo(page).getByText('已接受', { exact: true })).toBeVisible();
  await expect(actions.getByRole('button', { name: '取消预约' })).toBeVisible();
});

test('作者拒绝后进入终态且没有操作按钮', async ({ page }) => {
  await page.goto('/bookings/pending-offer');
  const actions = bookingActions(page);
  await actions.getByRole('button', { name: '拒绝预约' }).click();

  await expect(actions.getByRole('status')).toContainText('已拒绝预约。');
  await expect(bookingInfo(page).getByText('已拒绝', { exact: true })).toBeVisible();
  await expect(actions.getByRole('button')).toHaveCount(0);
});

test('申请者可以取消待处理预约', async ({ page }) => {
  await page.goto('/bookings/pending-offer');
  await switchIdentity(page, 'demo-b');
  const actions = bookingActions(page);
  await actions.getByRole('button', { name: '取消预约' }).click();

  await expect(actions.getByRole('status')).toContainText('预约已取消。');
  await expect(bookingInfo(page).getByText('已取消', { exact: true })).toBeVisible();
  await expect(actions.getByRole('button')).toHaveCount(0);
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
  const actions = bookingActions(page);
  await actions.getByRole('button', { name: '接受预约' }).click();

  await expect(actions.getByRole('alert')).toContainText('提供者在此时段已有预约。');
  await expect(bookingInfo(page).getByText('待处理', { exact: true })).toBeVisible();
  await expect(actions.getByRole('status')).toHaveCount(0);
  await expect(actions.getByRole('button', { name: '接受预约' })).toBeEnabled();
});

test('预约信息集中展示，offer 和 need 的角色附注与各自操作一致', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 850 });
  for (const { id, providerRole, consumerRole, message } of [
    {
      id: 'accepted-offer',
      providerRole: '帖子作者',
      consumerRole: '申请者',
      message: '希望获得入门指导',
    },
    {
      id: 'accepted-need',
      providerRole: '申请者',
      consumerRole: '帖子作者',
      message: '我可以提供帮助',
    },
  ]) {
    await page.goto(`/bookings/${id}`);
    const detail = page.getByRole('region', { name: '预约详情', exact: true });
    const info = bookingInfo(page);
    const actions = bookingActions(page);
    const fact = (term: string) =>
      info.getByText(term, { exact: true }).locator('..').getByRole('definition');

    await expect(actions.getByRole('heading', { name: '预约操作', exact: true })).toBeVisible();
    await expect(actions.getByRole('button', { name: '取消预约' })).toBeEnabled();
    await expect(info.getByText('已接受', { exact: true })).toBeVisible();
    await expect(fact('预约编号')).toHaveText(id);
    await expect(fact('预约时间').locator('time')).toHaveAttribute('datetime', /T.+Z$/);
    await expect(fact('预约时间')).toContainText('60 分钟');
    await expect(fact('提供者')).toContainText('演示用户甲');
    await expect(fact('提供者')).toContainText(providerRole);
    await expect(fact('需求者')).toContainText('演示用户乙');
    await expect(fact('需求者')).toContainText(consumerRole);
    await expect(info.getByText(message, { exact: true })).toBeVisible();

    await expect(actions.getByRole('term')).toHaveCount(0);
    await expect(actions.getByText(id)).toHaveCount(0);
    await expect(detail.getByText('已接受', { exact: true })).toHaveCount(1);
    await expect(detail.getByText(message, { exact: true })).toHaveCount(1);
  }
});

test('不存在的预约显示错误', async ({ page }) => {
  await page.goto('/bookings/does-not-exist');
  await expect(page.getByRole('alert').getByText('预约不存在。', { exact: true })).toBeVisible();
});

test('预约时间错误与输入框关联', async ({ page }) => {
  await page.goto('/listings/listing-photo');
  await switchIdentity(page, 'demo-b');
  await page.getByRole('button', { name: '提交预约申请' }).click();

  const input = page.locator('input[type="datetime-local"]');
  const error = page.getByRole('alert');
  await expect(error).toHaveText('请选择有效的预约时间。');
  const errorId = await error.getAttribute('id');
  if (!errorId) throw new Error('预约时间错误缺少 id');
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(input).toHaveAttribute('aria-describedby', errorId);
});

test('预约操作控件触控高度不少于 44px', async ({ page }) => {
  await page.goto('/listings/listing-photo');
  await switchIdentity(page, 'demo-b');
  const submit = page.getByRole('button', { name: '提交预约申请' });
  expect(await submit.evaluate((el) => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(
    44,
  );
  const input = page.locator('input[type="datetime-local"]');
  expect(await input.evaluate((el) => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(
    44,
  );

  await page.goto('/bookings/pending-offer');
  const accept = page.getByRole('button', { name: '接受预约' });
  expect(await accept.evaluate((el) => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(
    44,
  );
});
