# 在线部署（Vercel）

## 前置条件

- 生产分支：`main`
- 构建：`npm run build`，产物在 `dist/`
- SPA：所有非静态路径回退到 `index.html`（由根目录 `vercel.json` 提供）
- Mock：生产环境仍启用 MSW，worker 文件 `/skillswapMockServiceWorker.js` 必须原样可访问

## 方式 A：Vercel 网页导入（需要仓库管理员安装 GitHub App）

1. 由仓库 owner（`DakerDack`）在 vercel.com 安装 Vercel GitHub App，并授权 `skillswap-campus` 仓库。
2. New Project → Import Git Repository → 选择 `DakerDack/skillswap-campus`。
3. Framework Preset 选 `Vite`；Build Command `npm run build`；Output Directory `dist`。
4. Production Branch 设为 `main`，点击 Deploy。
5. 记录分配的线上 URL。

> 注意：B（`Mikeys5s`）不是仓库管理员，无法自己安装 GitHub App；这一步需要 owner 操作，或者改用方式 B。

## 方式 B：Vercel CLI（无需仓库管理员）

1. 在本地检出 `main`（或使用与 `main` 一致的工作区）。
2. `npx vercel login`，在浏览器完成登录。
3. `npx vercel --prod`，首次按提示选择项目名和当前目录。
4. 记录输出的 Production URL。

## 验收清单

- [ ] 首页通过 HTTPS 可访问
- [ ] 深链 `/listings/listing-photo` 直接刷新不 404
- [ ] 深链 `/bookings/accepted-offer` 直接刷新不 404
- [ ] `/skillswapMockServiceWorker.js` 返回 JavaScript，Content-Type 正确
- [ ] 浏览器网络面板中 `/api` 请求由 Service Worker 拦截，没有真实外网请求
- [ ] 切换演示身份后数据一致
- [ ] 两条完整流程可跑通（offer 与 need）
- [ ] 刷新后 Mock 数据恢复种子

## 已知限制

- 数据只存在当前标签页的 JavaScript 内存，刷新恢复种子，不跨标签页/设备。
- 这不是真实登录或数据库；页面上的“身份”只是演示身份切换。
