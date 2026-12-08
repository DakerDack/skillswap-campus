# Cloudflare Pages / 生产站与验收

## 已确认的生产环境

- **正式地址：[SkillSwap Campus](https://skillswap-campus-d8x.pages.dev)。** 用户已确认当前网站部署在 Cloudflare Pages，后续部署由用户本人负责。成员维护测试与验收，不自动合并或重新部署。
- 核查时正式 main 为 `e1d9a3c8eed9f6ee9e7751c1d37de2d4c185c84c`，固定部署 `https://0564b9f0.skillswap-campus-d8x.pages.dev`；主域 12 项运行时文件与该 main 构建逐项匹配。
- 新版桌面/375px 的 deployment/journeys 各 16 项实际通过；本地完整回归及 main CI 为 89 单元、102 浏览器通过。[生产记录](PRODUCTION_ACCEPTANCE_2026-12-08.md)列出日志、命令和范围。
- 1529acf 的完整线上 102 项通过及代理首次超时、两次纹理取消属于上一版，原失败保留；45ca981 的 [12 月 7 日验收](PRODUCTION_ACCEPTANCE.md)亦保留历史边界。新版 e1d9a3c 没有重新跑全量 102 项线上套件，不能混用。
- 构建命令 `npm run build`，输出 `dist`。稳定 Worker 必须直接返回 JavaScript，深链应回退到应用 HTML；后续始终按新的实际部署 SHA 复验。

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
