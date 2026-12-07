# C / 履约与评价

**分支：** `feature/fulfillment`。**业务归属：** `src/features/fulfillment/**`。

目标是完成预约列表与详情、需求者确认完成、评价及历史回看。可以独立开工；用预置 ACCEPTED/COMPLETED 预约开发，不需要等待 B 实现申请/接受界面。

当前实现、联调验证及课程材料可引用的证据见 [成员 C 履约评价交付证据](../development/C-fulfillment-delivery-2026-12-06.md)。

## 输入与现成公共基础

- 先读 [公共契约](../../CONTRACT.md)、`src/shared/contracts/index.ts`、`src/shared/api/README.md`。
- 使用 `useApi()` 的 `listMyBookings(filters?)`、`getBooking(id)`、`completeBooking(id)`、`createReview(input)` 和 `listReviews(listingId)`；展示帖子信息时读取 `getListing(id)`。
- 身份使用 `useSession().activeUserId`，共享类型使用 `Booking`、`BookingStatus`、`Review`、`CreateReviewInput`、`ApiResult<T>`。
- 种子 `accepted-offer`、`accepted-need` 可供完成确认；`completed-need` 可供新评价；`completed-offer` 已有 `review-offer`，用于已评价展示和重复评价反馈。确切字段和重置方式见公共 API 说明，不复制种子为组件数据库。

## 输出与页面接缝

保留 `src/features/fulfillment/index.tsx` 的具名导出：

| 导出                                    | 入口与职责                                                                                          |
| --------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `BookingsPage`                          | `/bookings`：当前身份参与的预约，按状态筛选、进入详情                                               |
| `BookingDetailPage({ bookingActions })` | `/bookings/:id`：用 `useParams()` 取 `id`，展示详情、确认完成和评价，并保留公共壳传入的预约操作插槽 |
| `BookingHistoryPanel`                   | `/profile`：预约历史与完成/评价记录                                                                 |

`bookingActions` 的类型为 `(onChanged: () => void) => ReactNode`。C 把自己的重新读取函数传入，例如 `bookingActions(reloadBooking)`；公共壳把该回调交给 B 的 `BookingActions`，B 接受/拒绝/取消成功后调用，C 随即重新读取预约。这样 C 不会停留在 B 操作前的旧状态。C 不重写预约响应、不依赖 B 的内部状态，也不修改 `src/app/App.tsx` 注册路由。个人页由公共壳组合 A/C 的面板。

## 权限、状态与交互

- 仅展示本人参与的预约，陌生 ID 不绕过 API 权限读取。provider/consumer 使用 API 返回字段：offer 的需求者是 sender，need 的需求者是 receiver。
- 只有 ACCEPTED 的 consumer 能确认 COMPLETED；不增加“必须等实际一小时结束”作为演示门槛。COMPLETED、REJECTED、CANCELLED 不能再转换。
- 仅 COMPLETED 的 consumer 能评价，每个预约最多一条；rating 为 1–5 整数，comment 去除首尾空白后不能为空。authorId 由 API 当前身份生成。
- 分别处理 loading、空预约、找不到、无权限、已评价和网络失败；提交中禁用重复操作，失败保留评价内容并可重试；成功后重新读取数据。
- 同页切换身份共享内存数据，刷新恢复种子；不承诺跨标签页或跨设备同步，不在组件直接读写 localStorage。

## 文件归属与跨模块责任

直接修改本 feature 及新增的本模块测试（例如 `src/features/fulfillment/*.test.ts`、`e2e/fulfillment.spec.ts`）。共享契约、Mock、公共路由和其他成员目录保持稳定；必要改动先说明影响。

当前分工（2026-12-07 用户确认）：生产站已部署到 [Cloudflare Pages](https://skillswap-campus-d8x.pages.dev)，后续部署由用户本人负责。C 继续维护测试设施与 CI，在已有设施上扩充集成用例，负责线上深层路由/Mock 等验收；A/B 同样必须为自己的模块写测试并保存结果。首次 Vitest/Playwright 配置、公共检查命令和 CI 基线已由公共准备完成，不要求其他成员等待 C 搭建。该分工调整不改变 C 的业务目录、API 或权限规则。

## 验收条件

- 初始种子即可展示列表/详情/历史；切换账号后只见本人参与的预约，不残留前一身份结果。
- 对 offer、need 分别由实际需求者完成并评价；提供者不能冒充需求者。未完成、重复评价、非法评分、空白评价和终态重复操作均有正确反馈。
- 集成后 B 接受、拒绝或取消成功时，C 详情无需手动刷新页面即可显示新状态；B 请求失败时保留原状态并反馈错误。
- 对新增展示/操作逻辑补单元测试；Playwright 从预置预约独立完成确认和评价，断言最终状态、评价内容及权限失败。
- 正式 main 的三模块已集成，从发布开始的流程 A、B 与冲突路径均已在线验收，见 [生产验收](../PRODUCTION_ACCEPTANCE.md)。后续变更保留这些原断言，不能用占位页、API 单测或旧版本结果代替新版本产品验证。
- 提交前运行公共检查和本模块浏览器测试；最终部署另记录在线 URL、深层路由、刷新重置、身份切换和 Mock 可用性。
