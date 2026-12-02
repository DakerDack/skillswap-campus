# SkillSwap Campus / 公共契约（待 Codex 最终审查）

**状态：DRAFT**。以下约定以课程 PPT 和 V1.1 为依据；Codex 审查后确认并冻结，再进入三人并行开发。

## 1. 一条核心业务
- 只有 `Listing` 技能供需帖子（offer/need）、`Booking` 预约和 `Review` 评价三条业务关联线。
- 不做真实支付、即时聊天或强制双向交换。
- 演示账号为甲/乙两个虚构身份，不等于真正的用户认证。

## 2. 数据类型
`src/shared/contracts/index.ts` 中的 User、Listing、Booking、Review。由统一 API 返回 `ApiResult<T>`：
- 成功：`{ ok: true, data: ... }`
- 失败：`{ ok: false, error: { code, message } }`
- 错误码：`INVALID_INPUT / NOT_FOUND / FORBIDDEN / CONFLICT / INVALID_STATE / NETWORK_ERROR`。

## 3. 订单状态
- `PENDING` → `ACCEPTED` / `REJECTED` / `CANCELLED`
- `ACCEPTED` → `COMPLETED` / `CANCELLED`
- 不能从终态重新编辑、完成或评价。
- 只有 Listing 作者能接受/拒绝申请；用户不能申请自己的帖子。
- 实际需求者：offer → 预约发起人；need → 帖子作者；只有实际需求者能确认完成并评价。
- 每个预约固定 60 分钟；接受预约时检查同一服务提供者的时段冲突。
- 正式实现前 Codex 必须审查：时间模型、重复预约判定、权限身份传入方式、持久化范围和请求失败处理。

## 4. 固定路由
`/`、`/explore`、`/publish`、`/listings/:id`、`/bookings`、`/bookings/:id`、`/profile`、`*`。

## 5. API 方法（待确定具体参数签名）
- A：`listListings`、`getListing`、`createListing`、`updateListing`
- B：`createBooking`、`respondBooking`、`cancelBooking`
- C：`listMyBookings`、`getBooking`、`completeBooking`、`createReview`、`listReviews`

正式开发**必须先补齐完整参数和返回类型**。本初始仓库故意没有将不明确的参数签名伪装成已冻结契约。

## 6. 变更规则
- A/B/C 各自在自己的模块内独立开发，引用 `src/shared/contracts` 与 `src/shared/api`。
- 公共契约变动必须通知受影响成员，并更新本文件；不要直接绕过公共 API 改别人的实现。
- 开发早期可以使用 MSW 内存 Mock；上线时务必说明模拟数据的作用域及重置行为。
- 真实业务 E2E 必须等功能实现后执行并记录结果；不能把占位路由通过当作业务通过。
