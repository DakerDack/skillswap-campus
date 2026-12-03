import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

const worker = setupWorker(...handlers);

/** 开发和生产预览共用；先启动再渲染，避免初次 /api 请求漏到真实网络。 */
export async function startMockWorker() {
  await worker.start({
    serviceWorker: { url: '/skillswapMockServiceWorker.js' },
    onUnhandledRequest: 'bypass',
    quiet: true,
  });
  return worker;
}
