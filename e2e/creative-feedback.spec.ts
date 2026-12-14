import { fillCategory } from './category-helpers';
import { expect, test, type Page } from '@playwright/test';

type FeedbackControlWindow = Window & {
  __feedbackHeld?: boolean;
  __releaseFeedback?: () => void;
  __feedbackRequests?: number;
};

async function controlFirstRequest(page: Page, method: 'GET' | 'POST', hold = false) {
  await page.addInitScript(
    ({ targetMethod, shouldHold }) => {
      const original = window.fetch.bind(window);
      let armed = true;
      window.fetch = async (input, init) => {
        const url = new URL(input instanceof Request ? input.url : String(input), location.href);
        const requestMethod = (
          init?.method ?? (input instanceof Request ? input.method : 'GET')
        ).toUpperCase();
        if (url.pathname !== '/api/listings' || requestMethod !== targetMethod)
          return original(input, init);
        const control = window as FeedbackControlWindow;
        control.__feedbackRequests = (control.__feedbackRequests ?? 0) + 1;
        if (!armed) return original(input, init);
        armed = false;
        if (!shouldHold) throw new TypeError('Injected one-request feedback failure');
        const response = await original(input, init);
        control.__feedbackHeld = true;
        await new Promise<void>((resolve) => {
          control.__releaseFeedback = resolve;
        });
        return response;
      };
    },
    { targetMethod: method, shouldHold: hold },
  );
}

test('Creative反馈沿真实请求呈现加载、空结果和发布成功，保留原ARIA语义', async ({ page }) => {
  await controlFirstRequest(page, 'GET', true);
  await page.goto('/explore');
  await expect
    .poll(() => page.evaluate(() => Boolean((window as FeedbackControlWindow).__feedbackHeld)))
    .toBe(true);
  const loading = page.locator('.creative-feedback > .feedback-message--loading');
  await expect(loading).toHaveAttribute('role', 'status');
  await expect(loading).toContainText('正在加载');
  await expect(loading.getByRole('button')).toHaveCount(0);
  await page.evaluate(() => {
    const release = (window as FeedbackControlWindow).__releaseFeedback;
    if (!release) throw new Error('Expected the real listing response to be held');
    release();
  });
  await expect(page.getByRole('article')).toHaveCount(20);
  await expect(loading).toHaveCount(0);

  const filters = page.getByRole('form', { name: '筛选帖子' });
  await filters.getByLabel('关键词', { exact: true }).fill('没有此技能的反馈检查');
  await filters.getByRole('button', { name: '应用筛选', exact: true }).click();
  const empty = page.locator('.creative-feedback > .feedback-message--empty');
  await expect(empty).toContainText('没有符合条件的帖子');
  await expect(empty).not.toHaveAttribute('role');
  await expect(page.getByRole('article')).toHaveCount(0);

  await page
    .getByRole('navigation', { name: '主导航' })
    .getByRole('link', { name: '发布需求', exact: true })
    .click();
  const form = page.getByRole('form', { name: '帖子表单' });
  await form.getByLabel(/^标题/).fill('反馈状态的真实互助');
  await fillCategory(form, '学习');
  await form.getByLabel(/^详细说明/).fill('通过现有 API 发布，确认成功反馈来自真实保存。');
  await form.getByRole('button', { name: '发布帖子', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: '反馈状态的真实互助', exact: true }),
  ).toBeVisible();
  const success = page.locator('.creative-feedback > .feedback-message--success');
  await expect(success).toHaveAttribute('role', 'status');
  await expect(success).toContainText('帖子发布成功');
});

test('320px减少动态时错误重试保留键盘操作、44px热区和真实请求结果', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await controlFirstRequest(page, 'POST');
  await page.goto('/publish');
  const form = page.getByRole('form', { name: '帖子表单' });
  await form.getByLabel(/^标题/).fill('键盘重试只创建一条');
  await fillCategory(form, '学习');
  await form.getByLabel(/^详细说明/).fill('第一次请求失败，保留输入后由重试按钮提交。');
  await form.getByRole('button', { name: '发布帖子', exact: true }).click();
  const error = form.locator('.creative-feedback > .feedback-message--error');
  await expect(error).toHaveAttribute('role', 'alert');
  await expect(error).toContainText('请求失败');
  await expect(form.getByLabel(/^标题/)).toHaveValue('键盘重试只创建一条');
  const retry = error.getByRole('button', { name: '重试', exact: true });
  await retry.focus();
  await page.keyboard.press('Shift+Tab');
  await expect(retry).not.toBeFocused();
  await page.keyboard.press('Tab');
  await expect(retry).toBeFocused();
  const bounds = await retry.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.width).toBeGreaterThanOrEqual(44);
  expect(bounds!.height).toBeGreaterThanOrEqual(44);
  await expect(retry).toHaveCSS('transform', 'none');
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    .toBe(true);
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('heading', { name: '键盘重试只创建一条', exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: '帖子发布成功' })).toBeVisible();
  expect(await page.evaluate(() => (window as FeedbackControlWindow).__feedbackRequests)).toBe(2);
  const listings = await page.evaluate(async () => {
    const response = await fetch('/api/listings', { headers: { 'X-Demo-User': 'demo-a' } });
    return response.json();
  });
  expect(
    listings.data.filter((listing: { title: string }) => listing.title === '键盘重试只创建一条'),
  ).toHaveLength(1);
});

test('Creative反馈在公共主题外仍可采用，默认Feedback外观不会被覆盖', async ({ page }) => {
  await controlFirstRequest(page, 'GET');
  await page.goto('/explore');
  const error = page.locator('.creative-feedback > .feedback-message--error');
  await expect(error).toContainText('请求失败');
  // 仅复制真实反馈的DOM作为样式隔离夹具；不插入或更改任何API业务数据。
  await error.evaluate((source) => {
    const host = document.createElement('div');
    host.setAttribute('data-testid', 'feedback-style-isolation');
    const plain = source.cloneNode(true) as HTMLElement;
    plain.setAttribute('data-testid', 'default-feedback');
    const creative = document.createElement('div');
    creative.className = 'creative-feedback';
    const themed = source.cloneNode(true) as HTMLElement;
    themed.setAttribute('data-testid', 'standalone-creative-feedback');
    creative.append(themed);
    host.append(plain, creative);
    document.body.append(host);
  });
  const plain = page.getByTestId('default-feedback');
  const creative = page.getByTestId('standalone-creative-feedback');
  await expect(plain).toHaveCSS('background-color', 'rgb(255, 242, 243)');
  await expect(plain.getByRole('button', { name: '重试' })).toHaveCSS('color', 'rgb(36, 83, 161)');
  const plainBackground = await plain.evaluate((node) => getComputedStyle(node).backgroundColor);
  await expect(creative).not.toHaveCSS('background-color', plainBackground);
  const retry = creative.getByRole('button', { name: '重试' });
  await expect(retry).not.toHaveCSS('color', 'rgb(36, 83, 161)');
  const bounds = await retry.boundingBox();
  expect(bounds!.width).toBeGreaterThanOrEqual(44);
  expect(bounds!.height).toBeGreaterThanOrEqual(44);
});

test('圆环重试按压只缩动作标记，减少动态与键盘重试保留真实行为', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await controlFirstRequest(page, 'GET');

  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    await page.emulateMedia({ reducedMotion });
    await page.goto('/explore');
    const error = page.locator('.creative-feedback > .feedback-message--error');
    await expect(error).toContainText('请求失败');
    await expect(error.locator('.creative-feedback-heading')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    const retry = error.getByRole('button', { name: '重试', exact: true });
    const label = retry.locator(':scope > span').first();
    const icon = retry.locator('.creative-feedback-retry-icon');
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    await retry.scrollIntoViewIfNeeded();
    await page.evaluate(() => document.fonts.ready);
    const beforeButton = await retry.boundingBox();
    const beforeLabel = await label.boundingBox();
    expect(beforeButton).not.toBeNull();
    expect(beforeLabel).not.toBeNull();
    expect(beforeButton!.width).toBeGreaterThanOrEqual(44);
    expect(beforeButton!.height).toBeGreaterThanOrEqual(44);

    await page.mouse.move(
      beforeButton!.x + beforeButton!.width / 2,
      beforeButton!.y + beforeButton!.height / 2,
    );
    await page.mouse.down();
    await expect(icon).toHaveCSS(
      'transform',
      reducedMotion === 'reduce' ? 'none' : 'matrix(0.88, 0, 0, 0.88, 0, 0)',
    );
    if (reducedMotion === 'reduce') await expect(icon).toHaveCSS('transition-duration', '0s');
    await expect(retry).toHaveCSS('transform', 'none');
    expect(await retry.boundingBox()).toEqual(beforeButton);
    expect(await label.boundingBox()).toEqual(beforeLabel);

    await page.mouse.move(1, 1);
    await page.mouse.up();
    await expect(error).toBeVisible();
    expect(await page.evaluate(() => (window as FeedbackControlWindow).__feedbackRequests)).toBe(1);
    await retry.focus();
    await page.keyboard.press('Shift+Tab');
    await expect(retry).not.toBeFocused();
    await page.keyboard.press('Tab');
    await expect(retry).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(
      page.getByRole('heading', { name: '校园摄影入门指导', exact: true }),
    ).toBeVisible();
    await expect(error).toHaveCount(0);
    expect(await page.evaluate(() => (window as FeedbackControlWindow).__feedbackRequests)).toBe(2);
  }
});
