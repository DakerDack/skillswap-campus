# 成员 B / 匹配与预约

**分支：** `feature/matching`。**路径归属：** `src/features/booking/**`。

按 [B 的任务说明](../../../docs/tasks/B-booking.md) 完成申请、接受、拒绝、取消和失败反馈。保留入口 `BookingRequest({ listingId })`、`BookingActions({ bookingId, onChanged })`；公共路由传入 ID，并将组件注入 A/C 的详情插槽，不要求成员修改 App 接线。接受、拒绝或取消成功后调用 `onChanged()`，触发 C 重新读取预约；失败不调用。

完整 API、MSW 和种子数据由开工基线直接提供。B 后续维护公共 API/Mock，但这不是 A/C 的开工依赖；不得未经沟通单方改动契约，也不在模块内部重建状态机或数据仓库。
