# A：同步 develop 与工程评审核对

日期：2026-12-08。用户要求先推进项目工程，材料定稿、个人反思和答辩演练最后进行。本轮不修改 `docs/delivery/` 正文，不接管 B/C 业务、不更新 main 或部署。

## 基线与实际修改

从 A `f2f35d600ffab2acb5cc967282b6b0fdba5d718f` 正常合入 develop `3e4a7230842f14467f0c17906637ccd7c097c933`，合并提交 `5e029b4587cb25d2d08c24e90060be1d4c2df3e9`，无文本冲突。保留 #10/#16/#15/#17 原作者提交，B/C 业务及其原回归与该 develop 一致。

同步后只更新 README、CODEX_START、INTEGRATION_READINESS 的工程现状及本记录/验证证据。相对 develop 的运行时差异仍仅为此前 A 的首页说明、HTML 图标引用和本地 SVG；不改共享契约、依赖、路由或已有视觉构图。main 的部署文件正常保留，不用 develop 目录覆盖 main。

## 原四项评审意见的落实

| 原意见                        | 最新处理与边界                                                                                                     |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| README 仍写等待可核验线上 URL | 正式 Cloudflare 地址、main `45ca981` 与历史线上证据已明确；后续预览不称为生产更新                                  |
| #10 的 base 尚待改为 develop  | #10 已在 develop `94876dc`，更新为已合并；不再列“转 Ready/待审”                                                    |
| B/C 读取重试归属不清          | C #16 重试帖子摘要；B #17 重试申请区自己的帖子读取，均已合并；剩余 `BookingActions` 的预约读取恢复另列，不重复分配 |
| CONTRACT 引用旧 main          | 当前 CONTRACT 状态已引用 `45ca981`，本轮不更改公共业务契约                                                         |

B 对旧 head `09e40e7` 的 CHANGES_REQUESTED 仍是实际评审状态。上述为 A 对意见的实现核对，不等于 B 已撤销或通过；现有 #12 推送后由相关成员复审，不自动合并。

## 验证与证据

本轮复用原检查、完整 Playwright 及 deployment/journeys，实际 Node 24.13.0、npm 11.6.2。缓存配置只适配本机已安装 Chrome、绝对输出路径、2 workers、零重试，不修改仓库测试、断言或超时。

| 检查                     | 本轮实际结果                                                                                                          |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `npm run check`          | 退出 0；类型、Lint、格式、7 文件 89 单元、生产构建通过                                                                |
| 原完整 Playwright        | 102 passed，39.0s，0 failed/skipped/flaky，零重试；含 #17 原有两项新增断言                                            |
| 本地 deployment/journeys | 16 passed，11.5s，0 failed/skipped/flaky；实际目标 localhost:4193，不是生产主域                                       |
| 1440/1280/768/375/320    | 35 页检查、43 场景、50 张截图；已测控件未发现小于 44px 的可见区域，无横向溢出或损坏图片                               |
| API 与运行异常           | 138 个 API 响应全部来自 Worker；控制台/页面异常、失败请求、HTTP 错误及 API 外发均 0                                   |
| B #17 独立实操           | 375px 定向抛出申请区一次 GET 网络故障，触屏重试后真实 API 恢复；空时间提交校验 ARIA 关联、输入与提交/重试 44px 均通过 |

实际命令：

```powershell
npm run check
npm run test:e2e -- --config node_modules/.cache/skillswap-playwright.config.mjs --retries=0 --reporter=line,json
$env:SKILLSWAP_RELEASE_URL = 'http://127.0.0.1:4193'
npx playwright test --config node_modules/.cache/develop-sync-online.config.mjs --project journeys --reporter=line,json
node node_modules/.cache/develop-sync-capture.mjs
```

首轮受限运行在 Vitest 启动 esbuild 子进程时报 `spawn EPERM`，当轮未运行单元测试与构建，不能记为通过。[原失败日志](../ui/develop-sync-evidence/check-sandbox.txt)保留。允许必要子进程后用同一 `npm run check` 完整重跑通过，没有修改 Vite、测试或产品代码以绕过错误。

[源范围与统计](../ui/develop-sync-evidence/source-check.json)、[工程日志](../ui/develop-sync-evidence/check.txt)、[完整浏览器日志](../ui/develop-sync-evidence/e2e.txt)、[预览日志](../ui/develop-sync-evidence/preview-acceptance.txt)及 [采集原记录](../ui/develop-sync-evidence/browser-check.json)入库；[375px 申请错误](../ui/develop-sync-evidence/booking-request-error-375.png)、[重试恢复与字段提示](../ui/develop-sync-evidence/booking-request-recovered-error-375.png)记录该专项。入库文本只规范终端控制符、换行与行尾空白，不删失败或警告；本地原输出保留。全部 50 张截图及原 JSON 报告在本地 `artifacts/creative-edition/develop-sync-2026-12-08/`；临时预览已关闭。

共享 API/Mock 的语句覆盖率 98.33% 不能解释为全 UI 覆盖率。主 chunk 554.59 kB 的既有体积警告保留，没有放宽阈值。

本地预览不等于新的线上验收，物理手机未测。B #17 已修复申请区恢复、字段关联与触控尺寸，但现有旧蓝色控件的品牌统一、响应区读取恢复仍由 B 收尾。原材料事实稿和 12 月 7 日历史审查保持原样。
