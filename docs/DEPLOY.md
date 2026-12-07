# Cloudflare Pages / 生产站与验收

## 已确认的生产环境

- **正式地址：[SkillSwap Campus](https://skillswap-campus-d8x.pages.dev)。** 用户已确认当前网站部署在 Cloudflare Pages，后续部署由用户本人负责。成员维护测试与验收，不自动合并或重新部署。
- 2026-12-07 的实际部署为 main `45ca9813bfd68da22434be03ceb4d391091e5578`。Cloudflare 提供方记录、固定部署 URL 与生产文件哈希相符，见 [生产验收](PRODUCTION_ACCEPTANCE.md)。
- 当前版本已通过真实线上验收：原全量 97 项、桌面 journeys 16 项、375px journeys 16 项均通过，包含 offer/need 两条完整流程。不同运行有重叠用例，不相加宣称独立覆盖数量。
- 构建命令 `npm run build`，输出目录 `dist`。本次实际检查的业务深链与刷新均正常，稳定 Worker 直接返回 JavaScript。后续按新的构建 SHA 复验，不能沿用旧版本结论。

## 后续版本的线上验收

检出实际部署对应的提交；先运行原 `playwright.online.config.ts` 的 `deployment`，再运行 `journeys`。后者自动包含前者作为依赖；失败时保留原结果，不跳过前置或放宽断言。

```powershell
$env:SKILLSWAP_RELEASE_URL = 'https://skillswap-campus-d8x.pages.dev'
npm run test:e2e -- --config playwright.online.config.ts --project deployment
npm run test:e2e -- --config playwright.online.config.ts --project journeys
```

命令需要匹配 Playwright 的浏览器。验收记录注明实际浏览器、视口、部署提交、地址、命令和结果；本机适配已安装 Chrome 的临时配置不作为全组统一配置。

- 对齐实际部署 Commit SHA，不能只凭站点名称或“部署成功”判断已上线所需代码。
- HTTPS 首页、图片、字体与业务入口可访问；帖子及预约深链直接打开和刷新正常。
- `/skillswapMockServiceWorker.js` 直接返回 JavaScript，不能被 SPA 回退为 HTML；Mock API 响应来自 Service Worker，不发往真实 API 网络。
- 同页切换身份，分别完成 offer/need 的发布、申请、接受、完成、评价和历史回看；保留权限、冲突和失败反馈检查。
- 整页刷新后恢复种子；失败与未运行项如实保留，本地预览不代替线上。

## 原 Vercel 方案的状态

Cloudflare 是当前正式平台，不再要求安装或授权 Vercel GitHub App。仓库的 `vercel.json` 随 main `45ca981` 保留，属于此前备用方案；Cloudflare 不使用该文件，本轮未改其内容。旧 Issue #14 应按已确认的 Cloudflare 状态更新或关闭，不要求再次部署到另一平台。

## 演示数据边界

数据只存在当前标签页 JavaScript 内存，同页切换演示身份共享，整页刷新恢复种子，不跨标签页、浏览器或设备。演示身份不是真实登录，MSW 不是真实数据库；上线并不改变这些约定。
