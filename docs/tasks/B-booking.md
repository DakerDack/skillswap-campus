# B / 匹配与预约

**分支：** `feature/matching`。**业务归属：** `src/features/booking/**`。

目标是完成 offer/need 的申请、接受、拒绝与取消界面，以及正确的时间、权限和失败反馈。这里的匹配是用户浏览后发起预约，不增加推荐算法。可以独立开工；不需要先完成 A 的发布页或 C 的订单页。

## 输入与现成公共基础

- 先读 [公共契约](../../CONTRACT.md)、`src/shared/contracts/index.ts`、`src/shared/api/README.md`。
- 通过 `useApi()` 使用 `getListing(id)`、`createBooking(input)`、`getBooking(id)`、`respondBooking(id, decision)` 和 `cancelBooking(id)`；`useSession().activeUserId` 提供当前演示身份。
- 复用 `CreateBookingInput`、`Booking`、`BookingStatus`、`ApiResult<T>` 和 `BOOKING_DURATION_MINUTES`。不把 API 错误改为页面自行猜测的成功状态。
- 可直接打开预置的 `listing-photo`、`listing-python` 和预约 `pending-offer`、`accepted-offer`、`accepted-need` 对应路由。Mock 已覆盖全部公共 API，不需要等待 A/C 产出数据。

## 输出与页面接缝

保留 `src/features/booking/index.tsx` 的具名导出：

| 导出                                                                                     | 接口与职责                                                             |
| ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `BookingRequest({ listingId }: { listingId: string })`                                   | 读取帖子，填写预约时间/留言，创建预约；公共壳将其注入帖子详情          |
| `BookingActions({ bookingId, onChanged }: { bookingId: string; onChanged: () => void })` | 读取预约，按当前身份和状态展示接受、拒绝、取消；公共壳将其注入预约详情 |

ID 由公共路由传入，不要求 A/C 添加接线，也不直接导入其他成员内部组件。各入口已注册，不需要修改 `src/app/App.tsx`。接受、拒绝或取消成功后调用 `onChanged()`，让 C 的详情重新读取预约；失败不调用。C 经函数插槽提供自己的刷新函数，B 不操作 C 的内部状态。B 同时刷新自己持有的数据，并使用户能查看 API 返回的预约详情；不建立模块自己的仓库。

## 时间、权限与状态

- 表单收集本地时间后转换为含时区的有效未来时间；提交 `scheduledAt`，存储为 UTC ISO，展示使用浏览器本地时区。每次固定 60 分钟，无改期功能。
- 不能申请自己的帖子或下架帖子。相同申请者、帖子和 UTC 开始时间已有 PENDING/ACCEPTED 时，重复申请返回 CONFLICT。
- 仅 receiver（帖子作者）接受/拒绝 PENDING；PENDING 仅 sender 可取消；ACCEPTED 双方可取消。终态不能重新操作。
- 接受时只检查同一 provider 的其他 ACCEPTED 时段，区间为 `[start, start+60min)`；相邻端点可接受。offer 与 need 的 provider/consumer 可能相反，使用 API 返回的字段。
- UI 可以提前提示，但 Mock/API 是规则判断的统一入口；不要在 B 再建一套状态机或冲突数据仓库。完成确认和评价由 C 负责。

## 交互与跨模块责任

具备读取 loading、无有效数据、无权限、成功及失败反馈。提交中禁用对应操作，失败保留输入、允许重试；切换身份后重新读取。INVALID_INPUT、FORBIDDEN、CONFLICT、INVALID_STATE、NOT_FOUND、NETWORK_ERROR 均按统一错误显示，不静默吞掉。

直接修改本 feature 和新增的本模块测试（例如 `src/features/booking/*.test.ts`、`e2e/booking.spec.ts`）。B 后续维护统一 API 与 MSW；**首次客户端、完整方法、handlers、独立种子和规则测试由本次公共准备直接完成**，不是分配给 B 的开工前置任务。公共接口变更须同步 CONTRACT、类型、Mock 和受影响测试，并告知相关成员，不能单方修改签名。

## 验收条件

- 甲/乙切换后分别从 offer、need 创建预约，正确记录 sender、receiver、provider、consumer；不存在“需求者永远等于申请者”的假设。
- 通过 `pending-offer` 独立验证作者接受/拒绝、申请者取消；使用接受状态种子验证取消和时段冲突反馈，不依赖 C 的页面完成。
- 自己帖子、重复提交、过去/无时区日期、越权、冲突和终态操作均有真实失败反馈，失败后不出现成功状态。
- 共享状态/冲突测试作为回归；对新增表单和交互逻辑补单元测试，不复制 Mock 实现来凑测试。Playwright 断言预约创建/状态变化以及至少一条拒绝路径。
- 提交前运行公共检查和本模块浏览器测试，保留真实结果；完整流程 A/B 等界面集成后另行验证。
