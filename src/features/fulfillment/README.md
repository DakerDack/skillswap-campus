# 成员 C / 履约与评价

**分支：** `feature/fulfillment`。**路径归属：** `src/features/fulfillment/**`。

在「我的预约」筛选状态并进入预约详情。用演示用户乙打开 `accepted-offer` 或 `accepted-need`，可确认履约并评价。双方均可在「个人中心」的互助历史查看终态预约与已有评价。

保留 [C 的任务说明](../../../docs/tasks/C-fulfillment.md) 中的三个入口。详情将重新读取预约的回调传给 `bookingActions(onChanged)`，接到 B 的操作成功通知后刷新状态。C 确认完成后同时刷新 B 的操作，避免继续显示取消入口。

`npm run test:e2e -- e2e/fulfillment.spec.ts` 使用预置预约检查独立履约流程。A、B、C 均接入后，`e2e/smoke.spec.ts` 执行从发布到评价的两条流程及预约冲突、拒绝、取消用例。
