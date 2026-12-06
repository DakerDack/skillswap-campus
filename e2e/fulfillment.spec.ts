import { expect, test, type Page } from '@playwright/test';
import type { ApiResult, Booking, Review } from '../src/shared/contracts';

type FulfillmentTestWindow = Window & {
  __releaseBookings?: () => void;
  __releaseReview?: () => void;
  __reviewRequests?: number;
};

function identity(page: Page) {
  return page.getByRole('combobox', { name: '演示身份' });
}

function navigation(page: Page) {
  return page.getByRole('navigation', { name: '主导航' });
}

function appointmentInfo(page: Page) {
  return page.getByRole('region', { name: '预约信息' });
}

const scenarios = [
  {
    kind: 'offer',
    bookingId: 'accepted-offer',
    listingId: 'listing-photo',
    listingTitle: '校园摄影入门指导',
    comment: '我学会了用校园光线调整构图。',
  },
  {
    kind: 'need',
    bookingId: 'accepted-need',
    listingId: 'listing-python',
    listingTitle: '希望学习 Python 入门',
    comment: '我现在可以独立写第一个 Python 小程序了。',
  },
] as const;

for (const { kind, bookingId, listingId, listingTitle, comment } of scenarios) {
  test(`${kind}：实际需求者从预约列表完成互助并在个人中心回看评价`, async ({ page }) => {
    await page.goto('/bookings');
    await page.getByRole('combobox', { name: '预约状态' }).selectOption('ACCEPTED');
    await expect(page.locator('a[href="/bookings/pending-offer"]')).toHaveCount(0);
    await page.locator(`a[href="/bookings/${bookingId}"]`).click();
    await expect(appointmentInfo(page).getByText(listingTitle, { exact: true })).toBeVisible();
    await expect(appointmentInfo(page).getByText('已接受', { exact: true })).toBeVisible();

    const complete = page.getByRole('button', { name: '确认完成', exact: true });
    const submit = page.getByRole('button', { name: '提交评价', exact: true });
    await expect(identity(page)).toHaveValue('demo-a');
    await expect(complete).toHaveCount(0);
    await expect(submit).toHaveCount(0);

    await identity(page).selectOption('demo-b');
    await expect(submit).toHaveCount(0);
    await complete.click();
    await expect(appointmentInfo(page).getByText('已完成', { exact: true })).toBeVisible();
    await expect(complete).toHaveCount(0);
    await page.getByRole('combobox', { name: '评分', exact: true }).selectOption('4');
    await page.getByRole('textbox', { name: '评价内容', exact: true }).fill(`  ${comment}  `);
    await submit.click();

    const review = page.getByRole('region', { name: '预约评价' });
    await expect(review.getByText('已评价 · 4 / 5 分', { exact: true })).toBeVisible();
    await expect(review).toContainText(comment);
    await expect(submit).toHaveCount(0);
    const storedReviews = await page.evaluate(async (id) => {
      const response = await fetch(`/api/reviews?listingId=${encodeURIComponent(id)}`, {
        headers: { 'X-Demo-User': 'demo-b' },
      });
      return (await response.json()) as ApiResult<Review[]>;
    }, listingId);
    expect(storedReviews.ok).toBe(true);
    if (storedReviews.ok) {
      expect(storedReviews.data.filter((entry) => entry.bookingId === bookingId)).toEqual([
        expect.objectContaining({ authorId: 'demo-b', rating: 4, comment }),
      ]);
    }

    await navigation(page).getByRole('link', { name: '个人中心' }).click();
    const history = page.getByRole('region', { name: '互助历史' });
    await expect(history).toContainText(comment);
    await history.locator(`a[href="/bookings/${bookingId}"]`).click();
    await expect(review).toContainText(comment);
    await expect(complete).toHaveCount(0);
    await expect(submit).toHaveCount(0);

    await identity(page).selectOption('demo-a');
    await expect(review).toContainText(comment);
    await expect(submit).toHaveCount(0);
  });
}

test('已评价预约直接显示原评价，缺少的预约显示找不到', async ({ page }) => {
  await page.goto('/bookings/completed-offer');
  await identity(page).selectOption('demo-b');
  await expect(page.getByRole('region', { name: '预约评价' })).toContainText(
    '指导清晰，很有帮助。',
  );
  await expect(page.getByRole('button', { name: '提交评价' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: '确认完成' })).toHaveCount(0);

  await page.goto('/bookings/nonexistent-booking');
  await expect(page.getByRole('alert')).toContainText('预约不存在。');
});

test('评价校验拦截空值，网络错误保留草稿并允许重试一次', async ({ page }) => {
  await page.addInitScript(() => {
    const fetchNormally = window.fetch.bind(window);
    const control = window as FulfillmentTestWindow;
    control.__reviewRequests = 0;
    window.fetch = async (input, init) => {
      const url = new URL(input instanceof Request ? input.url : String(input), location.href);
      if (url.pathname !== '/api/reviews' || init?.method !== 'POST') {
        return fetchNormally(input, init);
      }
      control.__reviewRequests = (control.__reviewRequests ?? 0) + 1;
      if (control.__reviewRequests === 1) throw new TypeError('Injected network error');
      if (control.__reviewRequests === 2) {
        await new Promise<void>((resolve) => {
          control.__releaseReview = resolve;
        });
      }
      return fetchNormally(input, init);
    };
  });

  await page.goto('/bookings/completed-need');
  const submit = page.getByRole('button', { name: '提交评价', exact: true });
  await expect(appointmentInfo(page).getByText('已完成', { exact: true })).toBeVisible();
  await expect(submit).toHaveCount(0);
  await identity(page).selectOption('demo-b');

  const rating = page.getByRole('combobox', { name: '评分', exact: true });
  const comment = page.getByRole('textbox', { name: '评价内容', exact: true });
  const error = page.getByRole('alert');
  await submit.click();
  await expect(error).toContainText('请选择 1 到 5 分。');
  await expect(rating).toHaveAttribute('aria-invalid', 'true');
  await expect(rating).toHaveAccessibleDescription('请选择 1 到 5 分。');
  await rating.selectOption('5');
  await expect(rating).toHaveAttribute('aria-invalid', 'false');
  await comment.fill('   ');
  await submit.click();
  await expect(error).toContainText('请输入评价内容。');
  await expect(comment).toHaveAttribute('aria-invalid', 'true');
  await expect(comment).toHaveAccessibleDescription('请输入评价内容。');
  expect(await page.evaluate(() => (window as FulfillmentTestWindow).__reviewRequests)).toBe(0);

  const draft = '失败后保留下来的评价。';
  await comment.fill(draft);
  await submit.click();
  await expect(error).toContainText('请求失败');
  await expect(comment).toHaveValue(draft);
  await expect(rating).toHaveValue('5');

  await submit.click();
  await expect
    .poll(() => page.evaluate(() => Boolean((window as FulfillmentTestWindow).__releaseReview)))
    .toBe(true);
  await expect(comment).toBeDisabled();
  await page.evaluate(() => (window as FulfillmentTestWindow).__releaseReview?.());
  await expect(page.getByRole('region', { name: '预约评价' })).toContainText(draft);
  await expect(submit).toHaveCount(0);
  expect(await page.evaluate(() => (window as FulfillmentTestWindow).__reviewRequests)).toBe(2);
});

test('列表筛选为空，切换身份后忽略前一个身份的延迟响应', async ({ page }) => {
  await page.addInitScript(() => {
    const fetchNormally = window.fetch.bind(window);
    const control = window as FulfillmentTestWindow;
    let delayFirstResponse = true;
    window.fetch = async (input, init) => {
      const url = new URL(input instanceof Request ? input.url : String(input), location.href);
      const actor = new Headers(init?.headers).get('X-Demo-User');
      const response = await fetchNormally(input, init);
      if (url.pathname !== '/api/bookings' || url.search || actor !== 'demo-a') return response;

      const result = (await response.clone().json()) as ApiResult<Booking[]>;
      if (!result.ok) return response;
      const accepted = result.data.find((booking) => booking.id === 'accepted-offer');
      if (!accepted) return response;
      result.data.push({
        ...accepted,
        id: 'demo-a-only',
        senderId: 'guest',
        consumerId: 'guest',
      });
      if (delayFirstResponse) {
        delayFirstResponse = false;
        await new Promise<void>((resolve) => {
          control.__releaseBookings = resolve;
        });
      }
      return Response.json(result);
    };
  });

  await page.goto('/bookings');
  await expect
    .poll(() => page.evaluate(() => Boolean((window as FulfillmentTestWindow).__releaseBookings)))
    .toBe(true);
  const user = identity(page);
  const seedLink = page.locator('a[href="/bookings/accepted-offer"]');
  const privateLink = page.locator('a[href="/bookings/demo-a-only"]');

  await user.selectOption('demo-b');
  await expect(seedLink).toBeVisible();
  await page.evaluate(async () => {
    (window as FulfillmentTestWindow).__releaseBookings?.();
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
  });
  await expect(privateLink).toHaveCount(0);

  await user.selectOption('demo-a');
  await expect(privateLink).toBeVisible();
  await user.selectOption('demo-b');
  await expect(seedLink).toBeVisible();
  await expect(privateLink).toHaveCount(0);

  await page.getByRole('combobox', { name: '预约状态' }).selectOption('REJECTED');
  await expect(page.getByText('没有符合此状态的预约。')).toBeVisible();
  await expect(seedLink).toHaveCount(0);
});

test('切换到无权限的身份后移除先前成功读取的预约详情', async ({ page }) => {
  await page.addInitScript(() => {
    const fetchNormally = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      const url = new URL(input instanceof Request ? input.url : String(input), location.href);
      const actor = new Headers(init?.headers).get('X-Demo-User');
      if (url.pathname === '/api/bookings/accepted-need' && actor === 'demo-b') {
        return Response.json(
          { ok: false, error: { code: 'FORBIDDEN', message: '只能访问自己参与的预约。' } },
          { status: 403 },
        );
      }
      return fetchNormally(input, init);
    };
  });

  await page.goto('/bookings/accepted-need');
  const details = page.getByText('希望学习 Python 入门', { exact: true });
  await expect(details).toBeVisible();
  await identity(page).selectOption('demo-b');
  await expect(page.getByRole('alert')).toContainText('只能访问自己参与的预约。');
  await expect(details).toHaveCount(0);
  await expect(page.getByRole('button', { name: '确认完成' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: '提交评价' })).toHaveCount(0);
});
