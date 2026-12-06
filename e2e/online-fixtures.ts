import { expect, test as base } from '@playwright/test';

export type OnlineOptions = { mockApiOnly: boolean };

export const test = base.extend<OnlineOptions & { checkMockApiNetwork: void }>({
  mockApiOnly: [false, { option: true }],
  checkMockApiNetwork: [
    async ({ baseURL, context, mockApiOnly }, use) => {
      if (!mockApiOnly) {
        await use();
        return;
      }

      if (!baseURL) throw new Error('线上验收缺少站点地址。');
      const { origin } = new URL(baseURL);
      const outgoing: string[] = [];
      // Chromium routes requests headed to the network, including Service Worker passthrough.
      await context.route(
        (url) =>
          url.origin === origin && (url.pathname === '/api' || url.pathname.startsWith('/api/')),
        async (route) => {
          const request = route.request();
          outgoing.push(`${request.method()} ${new URL(request.url()).pathname}`);
          await route.abort('blockedbyclient');
        },
      );

      await use();
      expect(outgoing, '发现试图到达真实网络的 Mock API 请求').toEqual([]);
    },
    { auto: true },
  ],
});
