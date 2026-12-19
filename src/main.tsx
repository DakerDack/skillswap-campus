import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './app/App';
import { enablePageRequests } from './shared/api';
import { DemoSessionProvider } from './shared/session';
import { accounts } from './shared/accounts';
import './app/styles.css';

const root = document.getElementById('root');
if (!root) throw new Error('缺少根节点 #root');

const app = ReactDOM.createRoot(root);
const showStartupError = () => {
  app.render(<p role="alert">模拟服务启动失败，请确认使用 HTTPS 或 localhost 后刷新重试。</p>);
};

async function start() {
  if (!accounts) {
    const { startMockWorker } = await import('./shared/mocks/browser');
    const worker = await startMockWorker();
    enablePageRequests();
    // 从浏览器前进后退缓存恢复时不会再次执行 main，重连成功后才恢复请求。
    window.addEventListener('pageshow', (event) => {
      if (!event.persisted) return;
      worker.stop();
      void startMockWorker().then(enablePageRequests).catch(showStartupError);
    });
  }
  app.render(
    <React.StrictMode>
      <DemoSessionProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </DemoSessionProvider>
    </React.StrictMode>,
  );
}
void start().catch(showStartupError);
