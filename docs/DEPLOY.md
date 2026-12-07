# 在线部署与验收

## 当前生产环境：Cloudflare Pages

- 地址：[SkillSwap Campus](https://skillswap-campus-d8x.pages.dev)。部署由用户本人负责，验收不自动合并或重新部署。
- 2026-12-07 的 Cloudflare GitHub 检查记录部署提交 `45ca9813bfd68da22434be03ceb4d391091e5578`；生产产物比对和真实线上结果见 [生产验收](PRODUCTION_ACCEPTANCE.md)。后续版本以新的构建 SHA 和验收记录为准。
- 构建命令 `npm run build`，输出目录 `dist`。Cloudflare 不读取 `vercel.json`；本次实际检查所有业务深链和刷新均返回正确页面，稳定 Worker 直接返回 JavaScript。
- 先执行现有 `playwright.online.config.ts` 的 `deployment`，再运行 `journeys`。后者会自动包含前者作为依赖；失败时保留原结果，不跳过前置或放宽断言。

```powershell
$env:SKILLSWAP_RELEASE_URL = 'https://skillswap-campus-d8x.pages.dev'
npm run test:e2e -- --config playwright.online.config.ts --project deployment
npm run test:e2e -- --config playwright.online.config.ts --project journeys
```

命令需要匹配 Playwright 的浏览器。验收记录须注明所用浏览器、视口、提交、地址、结果和 Mock 边界；本机临时适配已安装 Chrome 的配置不作为全组统一配置。

## Vercel（原部署方案，保留参考）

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
