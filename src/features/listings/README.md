# 成员 A / 技能供需

**分支：** `feature/skills`。**路径归属：** `src/features/listings/**`。

按 [A 的任务说明](../../../docs/tasks/A-listings.md) 完成发布/编辑、上下架、探索、搜索和详情。保留入口 `ExplorePage`、`PublishPage`、`ListingDetailPage({ bookingRequest })`、`MyListingsPanel`；详情通过 `useParams()` 读取 `id`，预约插槽由公共壳注入。

通过 `useApi()`、`useSession()` 使用共享契约和 Mock；不另建身份/数据仓库，不需要等待 B/C。后续承担 UI 规范与公共组件维护；公共壳和基础外观由开工基线直接提供。
