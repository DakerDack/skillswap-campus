# Round 3 / Mock Worker 整页刷新修复

> 本文为专项修复当时的真实记录，后续完整生产验证见 [最终交付说明](../../final-delivery.md)。

日期：2026-12-03。环境：Windows、Node 24.13.0、Chrome 158.0.8127.89、MSW 2.15.0。专项使用独立 Vite dev `http://127.0.0.1:4197`，没有重建 `dist`，没有修改 API、handlers、数据契约或 B/C 模块。

## 定位：不是脚本文件缺失

上轮普通 `goto` 的 60 次检查未自然复现；原截图流程确实曾记录错误。因此本轮不把“偶尔没出现”当作修复证明，也不靠改成 SPA-only 避开刷新。

核对 [MSW v2.15.0 官方 Worker](https://github.com/mswjs/msw/blob/v2.15.0/src/mockServiceWorker.js) 和 [官方启动实现](https://github.com/mswjs/msw/blob/v2.15.0/src/browser/utils/get-worker-instance.ts)：

1. 浏览器侧在 `beforeunload` 发送 `CLIENT_CLOSED`。
2. 官方 Worker 清理最后一个客户端时会 `self.registration.unregister()`。
3. 浏览器启动取得已有 registration 后直接调用 `existingRegistration.update()`，未等待或捕获该 promise；这与正在注销的 registration 存在竞争窗口。

本轮受控回归**发送真实 `CLIENT_CLOSED` 消息**，没有手动调用 `unregister()`，然后等待真实清理执行并更新同一 registration。旧实现中脚本 GET 仍为 HTTP 200 / 9,666 字节，空闲请求也仍能从本地服务器返回；但 registration 消失，三次 update 全部返回同文 `Not found`。这直接验证了最后客户端清理导致 registration 失效的路径，与脚本 404、旧预览进程或业务 API 返回错误不同。

该控制步骤使用测试端捕获返回值以断言失败，不修改生产错误处理，不过滤 `pageerror`。它验证的是竞态中的注销步骤，并不宣称自然 full-reload 竞态已能每次稳定重现。

## 最小修复与维护取舍

- `public/mockServiceWorker.js` 保持官方生成原件，SHA-256 与安装包 `node_modules/msw/lib/mockServiceWorker.js` 完全一致。
- 新增 `public/skillswapMockServiceWorker.js`，以同版官方 Worker 为基线，文件头保留完整 MIT 许可、上游版本、官方来源和本地差异说明。
- 唯一行为差异：`CLIENT_CLOSED` 仍删除该客户端，但不自动注销 registration；同时删掉本次改动造成孤立的 message-handler 客户端枚举。`resolveMainClient` 的客户端查询、消息处理、真实请求/响应序列化、Mock 激活与空闲 bypass 都保留。
- `src/shared/mocks/browser.ts` 仅指定新的 `serviceWorker.url`。不吞掉 update 异常、不增加全局错误过滤、不修改 MSW 库或锁文件，不盲目升级依赖。
- 协议版本和上游完整性标记保留，客户端的完整性检查及版本不匹配警告未禁用。未来升级 MSW 时须人工比对/重基此本地副本，不能只运行 `msw init` 就宣称副本已更新；之后重跑 lifecycle 回归。
- 取舍：没有活动客户端时注册保持空闲，浏览器仍可终止空闲 Worker；空集合时请求直接 bypass。浏览器清理站点数据或显式 unregister 仍可移除注册。业务数据仍在标签页 JS 内存，刷新恢复种子，不因注册保留而持久化。

最小差异与原件哈希验证见 [worker-source-verification.json](worker-source-verification.json)。

## 旧红 / 新绿的实际执行

临时配置保留在 `node_modules/.cache/worker-lifecycle.playwright.config.mjs`；它使用已安装 Chrome，启动独立 4197 dev，重试次数为 0。

```powershell
# 修改生产运行时之前，仅运行 CLIENT_CLOSED 回归：退出码 1，1 failed。
npx playwright test --config=node_modules/.cache/worker-lifecycle.playwright.config.mjs --grep CLIENT_CLOSED

# 修改生产运行时之后，运行完整 lifecycle 专项：退出码 0，4 passed，13.9 秒。
npx playwright test --config=node_modules/.cache/worker-lifecycle.playwright.config.mjs
```

| 检查                          | 实际结果                                                                                                                                                                                                            |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 同一 `CLIENT_CLOSED` 控制回归 | 旧版 3/3 update 失败且注册不存在；新版 3/3 成功且注册保留。空闲请求为本地 HTML bypass，整页 reload 后 Mock JSON 恢复正常。                                                                                          |
| HTTP 缓存禁用 / 启用          | 两种缓存设置各访问 `/`、`/explore`、`/listings/listing-photo`、`/bookings/accepted-offer`，每次均有真正 `goto` 和 `reload`；共 16 次整页导航，API 断言全部通过，8 次 Worker 文件读取均 HTTP 200，`pageerror` 为空。 |
| SPA 与标签页数据              | 通过真实 API 创建测试帖子，主导航到首页再回探索仍可读取；整页刷新后该记录消失、种子恢复，`pageerror` 为空。                                                                                                         |
| 已有旧注册迁移                | 临时同源文档先注册并激活真正的 `/mockServiceWorker.js`，模拟旧版 beforeunload 的 `CLIENT_CLOSED`；随后直接访问详情，切换到 `/skillswapMockServiceWorker.js`，API、详情和再次 reload 均正常，无 `pageerror`。        |

证据：

- [原实现失败 JSON](worker-lifecycle-red.json)、[失败控制步骤原始值](worker-lifecycle-red-control.json)、失败 trace（完整文件仅留本地原始归档，不纳入精选证据）。
- [新实现完整 JSON](worker-lifecycle-green.json)、[控制步骤原始值](worker-lifecycle-green-last-client-cleanup.json)、[冷暖导航原始值](worker-lifecycle-green-full-navigation.json)。
- 另有一次最初的临时 `.ts` 配置被 Node 24 拒绝类型剥离，**尚未进入测试体，不计为回归红灯**；改为等价 `.mjs` 后才得到上述真实旧版失败。

定向 Prettier、ESLint（运行时、专项测试和本地 Worker）、严格 TypeScript 检查均退出 0。全项目最终 check、生产构建及完整 E2E 由主任务统一执行；此处不预填尚未执行的生产验证结果。
