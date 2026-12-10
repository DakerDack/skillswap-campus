# 静态图片加载收尾 / 2026-12-10

基线 main `7070c3776a1773ccc9a3be1823fe4e834a3e6282`，独立分支 `codex/static-image-loading-2026-12-10`。用户要求解决上轮遗留问题，并已授权通过检查后合并和部署；沿用 Git 集成，不修改 Cloudflare 设置。课程材料、本人反思及演练后置。

## 发现与取舍

12 月 8 日正式生产全量为 106/107，主题图原 5 秒完成断言失败；独立复测 1/3 通过，图片最终可以加载。该历史失败保留在 PR #24 及本地 `artifacts/creative-edition/release-pr24-2026-12-08/`，不改写为通过。

本轮发现两条独立因素：

- 旧 Worker 会对图片/字体调用 `respondWith`，经过 MSW 请求消息、透传 fetch 和响应克隆，尽管业务 Mock 只需要同源 `/api`。新增测试实测旧版 `fromServiceWorker() === true`，形成确定的红灯。参考 [MSW 对 Worker 层短路的讨论](https://github.com/mswjs/msw/discussions/1424)；普通 `onUnhandledRequest: 'bypass'` 不等于绕开 Worker 的处理路径。
- 本机当前代理访问 Cloudflare 出现 TLS 连接关闭，显式代理 curl 失败，`curl --noproxy '*'` 返回 200。明确使用 `--no-proxy-server` 后，未修复的旧生产主题用例也能 3/3 通过。因此不能将历史加载失败全部归于 Worker，也不能将本机代理故障写成站点代码错误。两条证据分别保留。

采用最小修正：稳定 Worker 仅在同源 `/api`、`/api/` 子路径处理请求；其余请求直接交给浏览器加载与取消，不为静态资源做 MSW 透传、响应复制或数据持久化。没有更换、压缩、裁切已认可图片，没有改首页/探索、B/C、共享 API 或业务规则，也不增加加载重试和超时。原 107 项测试及断言原文保留。

这消除了已证实的静态资源拦截路径。不能承诺任意网络下大图都在 5 秒内完成；修复验收以原断言在候选部署和正式生产的重复、完整测试为依据。

## 实际本地检查

| 检查                          | 结果                                             | 证据                                                             |
| ----------------------------- | ------------------------------------------------ | ---------------------------------------------------------------- |
| 新静态资源边界测试，旧 Worker | FAIL：预期非 Worker 响应，实际为 Worker 响应     | [红灯](../ui/image-loading-fix-evidence/red.txt)                 |
| 静态边界、主题与原生命周期    | PASS：9 项                                       | [专项](../ui/image-loading-fix-evidence/focused.txt)             |
| `npm run check`               | PASS：类型、Lint、格式、89 单元及构建            | [日志](../ui/image-loading-fix-evidence/check.txt)               |
| 原全量 + 新边界测试           | PASS：108 项，39.4 秒，零重试                    | [日志](../ui/image-loading-fix-evidence/full-local.txt)          |
| 未修复旧生产，明确直连        | PASS：原主题用例重复 3 次，18.1 秒               | [对照](../ui/image-loading-fix-evidence/baseline-direct.txt)     |
| 未修复旧生产，经原默认链路    | FAIL：3 次均在进入页面前连接关闭，未进入配图断言 | [网络失败](../ui/image-loading-fix-evidence/baseline-online.txt) |

[范围核对](../ui/image-loading-fix-evidence/scope-check.json)确认 `src`、全部视觉素材、官方 Worker 原件、原主题/生命周期测试、依赖和原配置未改。新增一项测试同时要求图片/字体不经 Worker、真实 API 仍经 Worker；后者使用真实 MSW 数据，避免通过关闭 Mock 伪造通过。API/Mock 的 98.33% statement 覆盖率不解释为全 UI；原 500kB bundle 警告不在本次图片加载修复范围。

## 维护与后续验收

运行时仅改稳定 Worker 的 fetch 入口及差异说明；空闲 registration 保留、旧注册迁移、协议版本及完整性警告保持。公共影响已在 CONTRACT 的“静态资源加载边界”记录；升级 MSW 时需同时复核两个本地差异，重跑静态边界和生命周期回归。

本页是候选修复的工程记录。通过候选部署的原主题重复测试、完整 CI 后，按用户授权正常合并；正式生产须核对精确新 main 与 Worker 哈希，执行原 deployment/journeys、108 项全量及原失败用例重复检查，结果和真实截图补在发布 PR 与本地原始证据目录，不用本地结果代替线上。
