import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './app/App';
import { DemoSessionProvider } from './shared/session';
import { startMockWorker } from './shared/mocks/browser';
import './app/styles.css';

const root = document.getElementById('root');
if (!root) throw new Error('缺少根节点 #root');

startMockWorker()
  .then(() => {
    ReactDOM.createRoot(root).render(
      <React.StrictMode>
        <DemoSessionProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </DemoSessionProvider>
      </React.StrictMode>,
    );
  })
  .catch(() => {
    root.textContent = '模拟服务启动失败，请确认使用 HTTPS 或 localhost 后刷新重试。';
  });
