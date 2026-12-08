# 2026-12-08 / 生产验收与后续发布复验

本页按实际版本记录两次运行，不能将旧版全量 PASS 直接写成新版全量线上通过。正式入口为 [Cloudflare Pages](https://skillswap-campus-d8x.pages.dev)，部署由用户本人负责；本轮没有合并或部署操作。

## 最新发布 e1d9a3c：部署与核心流程 PASS，视觉收尾仍待完成

实际 main `e1d9a3c8eed9f6ee9e7751c1d37de2d4c185c84c` 包含 #21 的响应区读取重试，经 #22 发布。固定部署为 [0564b9f0](https://0564b9f0.skillswap-campus-d8x.pages.dev)。

- 提供方提交记录、正式域名/固定部署首页及 main 本地构建一致；12 项运行时文件逐项 200、SHA-256 相同，包括主 JS/CSS、字体、图片、图标与 Worker。[版本](ui/booking-pr21-evidence/version-check.json) · [提供方记录](ui/booking-pr21-evidence/provider-checks.json)。
- main CI 为 89 单元、102 浏览器通过：[日志摘录](ui/booking-pr21-evidence/main-ci-excerpt.txt)。本机精确源也执行类型、Lint、格式、89 单元、构建和原 102 项浏览器回归，零重试通过，见 [工程输出](ui/booking-pr21-evidence/check.txt)、[本地回归](ui/booking-pr21-evidence/full-local.txt)。
- 新版正式主域的原 deployment/journeys：桌面、375px 触屏仿真各 16 项通过，均 0 failed/skipped/flaky、零重试；后者包含前者作为依赖。两条从新发布到申请、接受、实际需求者完成、评价及个人历史的流程实际执行；深链/刷新、Worker MIME/controller、Mock API 网络保护、冲突、拒绝及取消保留。[桌面输出](ui/booking-pr21-evidence/journeys.txt) · [手机输出](ui/booking-pr21-evidence/mobile.txt)。
- #21 新读取恢复另有本地精确源 20 个功能/响应式场景通过；视觉对照未通过采用要求。详见 [专项复核](reviews/BOOKING_PR21_REVIEW_2026-12-08.md)，不将本地故障注入实拍标成线上截图。
- **本轮没有对 e1d9a3c 重新执行完整 102 项线上套件。** 当前证据为新 main CI/本地全量 + 新生产核心流程和部署检查；上一版 1529acf 的全量线上结果在下节独立保留。

机器结果与范围见 [source-check.json](ui/booking-pr21-evidence/source-check.json)。当前确定的工程收尾是 B 对 Creative 规范的采用与新路径的持久 CI 回归，不再将已完成的响应区读取重试列为未开发。

## 上一版 1529acf：完整线上验收与真实失败记录

精确提交 `1529acf42b31c3ad43934279f4cb44784c2ae656`，固定部署 [8e243fb9](https://8e243fb9.skillswap-campus-d8x.pages.dev)。当时 main/生产一致，12 项运行时文件与本地构建逐一匹配。[版本](ui/production-2026-12-08-evidence/1529acf/version-check.json) · [提供方记录](ui/production-2026-12-08-evidence/1529acf/provider-checks.json)。

| 原运行                               | 实际结果                               | 状态/证据                                                                                                                                                                                          |
| ------------------------------------ | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 本地工程检查                         | 89 单元、类型/Lint/格式/构建通过       | PASS；[日志](ui/production-2026-12-08-evidence/1529acf/check.txt)                                                                                                                                  |
| 线上 deployment；桌面/375px journeys | deployment 1 项、journeys 各 16 项通过 | PASS；[汇总](ui/production-2026-12-08-evidence/1529acf/results.json)、[桌面](ui/production-2026-12-08-evidence/1529acf/journeys.txt)、[手机](ui/production-2026-12-08-evidence/1529acf/mobile.txt) |
| 显式本机代理的全量线上轮次           | 101 passed / 1 failed，207.4s          | FAIL 保留；[原输出](ui/production-2026-12-08-evidence/1529acf/full-online.txt)                                                                                                                     |
| 无显式代理的原 Worker 套件对照       | 4 passed，36.3s                        | PASS；[输出](ui/production-2026-12-08-evidence/1529acf/worker-direct.txt)、[生命周期记录](ui/production-2026-12-08-evidence/1529acf/worker-positive-controls.json)                                 |
| 无显式代理的全量线上重跑             | 102 passed，172.1s，零失败/跳过/重试   | PASS；[输出](ui/production-2026-12-08-evidence/1529acf/full-no-explicit-proxy.txt)                                                                                                                 |

原冷暖缓存失败是 30 秒总测试预算耗尽：[trace 时序摘要](ui/production-2026-12-08-evidence/1529acf/worker-timeout-trace-summary.json)中最后 reload 开始只剩约半秒，此前多次进入、刷新均成功，存在冷缓存图片/请求累计等待。无显式代理对照和全量重跑没有改断言或超时。不据此宣称代理是唯一原因，也不把后一次 PASS 抹掉原 FAIL。

旧版五宽度 1440/1280/768/375/320：35 页检查、43 场景、50 截图；138 个已观察 API 响应来自 Worker，无控制台/页面异常、HTTP 错误或 API 外发。但存在两次纸张纹理 `ERR_ABORTED`（1440/320px），准确取消阶段当时未记录。[采集原记录](ui/production-2026-12-08-evidence/1529acf/browser-check.json)保留；[网络空闲六页对照](ui/production-2026-12-08-evidence/1529acf/network-diagnostic.json)零失败、纹理 200/2199228 字节；[快速切换对照](ui/production-2026-12-08-evidence/1529acf/request-phase.json)亦未复现。没有将其隐藏或写成“全程零请求异常”。

关键旧版生产实拍：[首页 1440px](ui/production-2026-12-08-evidence/1529acf/home-1440.png)、[探索 375px](ui/production-2026-12-08-evidence/1529acf/explore-375.png)。完整 50 张、原 JSON 套件报告、失败 trace 及画廊保留在本地 `artifacts/creative-edition/production-acceptance-2026-12-08-main-1529acf/`；入库部分为关键证据，不伪装整个本地工件均已上传。

## 实际运行方式与适用边界

两次均使用已有 Chrome 158.0.8127.108、2 workers、零重试。临时配置继承仓库原配置与断言，只设本机 channel、目录、目标和网络路径；完整线上配置关闭本地 webServer。新版实际命令：

```powershell
npm run check
npm run test:e2e -- --config node_modules/.cache/skillswap-playwright.config.mjs --retries=0 --reporter=line,json
node node_modules/.cache/pr21-version.mjs
$env:SKILLSWAP_RELEASE_URL = 'https://skillswap-campus-d8x.pages.dev'
npx playwright test --config node_modules/.cache/pr21-online.config.mjs --project journeys --reporter=line,json
npx playwright test --config node_modules/.cache/pr21-mobile.config.mjs --project journeys --reporter=line,json
```

**BLOCKED：必验项无外部阻塞。** 不能将 Safari/Firefox、物理手机或所有网络条件写为已验证；触屏是浏览器仿真。API/Mock 98.33% 语句覆盖率有范围限制，主 chunk 的既有 500 kB 警告保留。

在 V1.1 的同标签页 Mock 演示边界内，部署和两条业务闭环可用；新版视觉细节与上述传输稳定性记录分别保留。数据仅存在当前标签页内存，刷新恢复种子，演示身份不是认证或数据库。后续部署仍按新 SHA 复验，不用本页替代新运行。材料定稿、个人反思及人工演练继续后置。
