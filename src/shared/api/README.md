# 公共 API 与独立 Mock 数据

页面使用 `useApi()` 获取当前演示身份的统一客户端；非组件测试使用 `createApi(() => actorId)`。完整方法签名见 `src/shared/contracts/index.ts`，权限和状态规则见根目录 `CONTRACT.md`。请求按需读取当前身份，切换账号不需要重新创建客户端。

```ts
const result = await api.listListings({ kind: 'offer', query: '摄影' });
if (result.ok) {
  // 使用 result.data；失败时显示 result.error.message。
}
```

所有方法返回 `ApiResult<T>`；普通网络、JSON 和响应信封错误返回 `NETWORK_ERROR`。调用方不要直接读写 Mock 仓库或 `localStorage`，也不要把演示身份头当作真实认证。

## 固定开发数据

| ID                  | 场景                   | 身份                     |
| ------------------- | ---------------------- | ------------------------ |
| `demo-a` / `demo-b` | 演示用户甲 / 乙        | 同一学生角色，无注册登录 |
| `listing-photo`     | 上架 offer 摄影帖子    | 作者/提供者甲            |
| `listing-python`    | 上架 need Python 求助  | 作者/需求者乙            |
| `pending-offer`     | 待处理摄影预约         | 乙申请，甲可接受/拒绝    |
| `accepted-offer`    | 已接受摄影预约         | 甲提供，乙可确认完成     |
| `accepted-need`     | 已接受 Python 求助预约 | 甲提供，乙可确认完成     |
| `completed-offer`   | 已完成且已评价         | `review-offer`，评价者乙 |
| `completed-need`    | 已完成、未评价         | 乙可独立测试评价         |

预约时间相对种子创建时刻生成：待处理为 +24 小时，两个已接受为 +48/+72 小时，已完成为 -48/-24 小时。新建预约请根据当前时间生成将来 ISO 时间，不硬编码日历日期。

2026-12-11 技能覆盖扩展：预置帖子共 20 条、10 类，每类各一条 offer/need；上述固定帖子、预约及评价 ID 均保留。摄影、编程之外还包含视觉设计、语言交流、音乐、运动、办公效率、学习方法、手作、生活技能。两个演示身份各有 10 条帖子，并各自包含供给与求助；不要再假设列表只有两条或每位作者只有一条。分类仍是自由文本、按完整文本精确匹配，没有新增 API 枚举或分类接口。完整内容在 `src/shared/mocks/seed.ts`，本次验证见 [技能覆盖记录](../../../docs/development/A-skill-categories-2026-12-11.md)。

## 生命周期与测试

浏览器入口先 `await startMockWorker()`，开发和生产预览均启用相同 MSW handlers。数据仅保存在当前标签页内存；同页切换身份共享变化，刷新恢复种子，不同标签页/浏览器/设备互不共享。这里没有生产数据库。

Node 测试使用 `createMockStore()` 与 `createMockServer(store)`，并在每例执行 `resetMockStore(store)` 和 `server.resetHandlers()`。公开 API 为相同 HTTP `/api` 路由；没有调试重置 HTTP 端点。默认未匹配的 `/api/*` 返回统一 `NOT_FOUND`，避免泄漏到真实网络。

本次公共基线已提供客户端、数据仓库、MSW 与规则测试。成员 B 负责后续 API/Mock 维护和集成审查，A/C 可以直接用上述固定数据开发，不等待 B 的预约页面。
