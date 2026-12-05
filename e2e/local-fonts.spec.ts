import { expect, test } from '@playwright/test';

test('字体服务不可用时页面与深层刷新正常，Creative保留本地品牌字体且不请求外部字体', async ({
  page,
}) => {
  const externalFonts: string[] = [];
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) => {
    externalFonts.push(route.request().url());
    return route.abort('timedout');
  });

  for (const path of ['/', '/explore', '/publish', '/bookings', '/profile', '/missing-page']) {
    await page.goto(path);
    await expect(page.getByRole('navigation', { name: '主导航' })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(externalFonts).toEqual([]);
    if (path !== '/missing-page') {
      await expect(page.locator('.creative-preview')).toHaveCSS(
        'font-family',
        'Arial, "Microsoft YaHei", "PingFang SC", sans-serif',
      );
      expect(await page.evaluate(() => document.fonts.check('34px Anton'))).toBe(true);
    }
  }

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/listings/listing-photo');
  await page.reload();
  await expect(page.getByRole('heading', { name: '技能信息详情', exact: true })).toBeVisible();
  const identity = page.getByRole('combobox', { name: '演示身份' });
  await identity.selectOption('demo-b');
  await expect(page.getByRole('region', { name: '预约申请' })).toBeVisible();
  const response = await page.evaluate(async () => {
    const result = await fetch('/api/listings', { headers: { 'X-Demo-User': 'demo-b' } });
    return { status: result.status, body: await result.json() };
  });
  expect(response.status).toBe(200);
  expect(response.body.ok).toBe(true);
  expect(externalFonts).toEqual([]);
});
