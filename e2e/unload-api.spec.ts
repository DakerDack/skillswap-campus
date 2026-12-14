import { expect, test } from '@playwright/test';

test('整页刷新遇到上一页迟到的预约响应，后续读取不能越过 Mock Worker', async ({
  page,
  context,
}) => {
  const outgoing: string[] = [];
  await context.route(
    (url) => url.pathname.startsWith('/api/'),
    async (route) => {
      outgoing.push(new URL(route.request().url()).pathname);
      await route.abort('blockedbyclient');
    },
  );
  // 将初次预约响应留到卸载开始后才交给详情页，复现慢资源触发的后续读取。
  await page.addInitScript(() => {
    if (sessionStorage.getItem('held-booking')) return;
    const normal = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      const result = await normal(input, init);
      const url = new URL(input instanceof Request ? input.url : String(input), location.href);
      if (
        url.pathname !== '/api/bookings/accepted-offer' ||
        sessionStorage.getItem('held-booking')
      ) {
        return result;
      }
      const response = new Response(await result.text(), {
        status: result.status,
        headers: result.headers,
      });
      sessionStorage.setItem('held-booking', 'true');
      await new Promise<void>((resolve) => {
        window.addEventListener('beforeunload', () => setTimeout(resolve, 100), { once: true });
      });
      return response;
    };
  });
  await page.goto('/bookings/accepted-offer');
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('held-booking'))).toBe('true');
  // 让新文档稍后提交。上一文档仍然可以运行，此时 MSW 已经收到 CLIENT_CLOSED。
  await page.route(
    (url) => url.pathname === '/bookings/accepted-offer',
    async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 700));
      await route.continue();
    },
  );
  await page.reload();
  await expect(page.getByRole('region', { name: '预约信息' })).toContainText('已接受');
  expect(outgoing).toEqual([]);
});
