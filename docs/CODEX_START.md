# Codex / 从当前集成基线继续

当前阶段是**已有规范的工程收尾**。核查时 main 为 `e1d9a3c`、develop 为 `2c3e3cc`；#12/#17/#21 已合入，#22 已发布，正式入口为 [Cloudflare Pages](https://skillswap-campus-d8x.pages.dev)。[12 月 8 日生产记录](PRODUCTION_ACCEPTANCE_2026-12-08.md)区分旧版 1529acf 全量线上结果与新版 e1d9a3c 的部署/核心流程复验；不再按 45ca981 或“#12 待审”安排当前任务。**部署由用户本人负责**，材料定稿、个人反思和演练最后再做。

## 开工入口

1. 阅读 `AGENTS.md`、[公共契约](../CONTRACT.md)、[开发前审查](PREPARATION_REVIEW.md)、[实际验证记录](VALIDATION.md)，并参照 `docs/reference/` 的课程 PPT 和 V1.1 方案。
2. 检查当前工作区和远程分支；已有成果先保留，不重置、不覆盖、不重复创建仓库。分支关系见 [REMOTE_REPO.md](REMOTE_REPO.md)。
3. 使用 Node.js 24 LTS（或兼容的 22.12+），先 `npm ci`，再 `npm run dev`。以锁文件恢复环境，不让三个成员分别更新公共依赖。
4. 按 [A](tasks/A-listings.md)、[B](tasks/B-booking.md)、[C](tasks/C-fulfillment.md) 的归属，在统一 develop 基线上开发。直接使用 `useApi()`、`useSession()` 和预置 Mock；不需要等待其他成员页面完成。

## 公共约束

- A 在 `feature/skills`，B 在 `feature/matching`，C 在 `feature/fulfillment`。模块具名导出和插槽已由公共路由组合，各成员无需修改 App 注册入口。
- C 的 `bookingActions(onChanged)` 函数插槽把自己的重新读取函数交给 B；B 接受/拒绝/取消成功后调用 `onChanged()`，让详情更新，不另建全局业务仓库。
- 修改共享类型、API、状态或路由时说明影响，相关成员确认后同步 CONTRACT、类型、Mock 和测试；无需签字、复杂审批表或每次写 ADR。
- offer 的 consumer 是申请者，need 的 consumer 是帖子作者；直接使用 API 返回的 providerId/consumerId。不要为图省事把需求者写死为 sender。
- Mock 是当前标签页内存演示数据，刷新恢复种子，不能称为真实登录、数据库或多设备同步。页面只使用公共 API。
- 普通实现问题自主解决；真正改变 V1.1 方向或核心规则时暂停。非阻塞优化不拖延开工，不开发支付、聊天、仲裁、推荐算法或强制双向交换。

## 每个可运行小功能的检查

运行 `npm run typecheck`、`npm run lint`、`npm run format:check`、`npm run test`、`npm run build`，并实际运行相关 Playwright 用例。浏览器首次使用前按项目说明安装 Chromium。以实际退出码和断言结果记录，不以“写了测试”代替运行。

A 的 #12 已获 B 正式批准并通过 #19 发布；B #17 的申请区重试、字段 ARIA 和 44px 已完成；C #10/#16 的去重/摘要重试已完成；B #21 的响应区读取重试已通过 #22 进入 main。A 已对 #21 做 [合并后专项复核](reviews/BOOKING_PR21_REVIEW_2026-12-08.md)，20 个功能/响应式场景通过，视觉采用尚未通过。

用户随后授权 A 直接修正上述两个缺口，不再转交 B。本轮仅改预约展示层，并在原 booking 测试中追加 5 项回归；已有圆环动作、CreativeFeedback 和原生字段接入，预约业务逻辑、共享 API 与 C 保持不变。本机 89 单元、107 浏览器通过，五宽度与触屏证据见 [候选修正](development/A-booking-creative-fix-2026-12-08.md)。改动继续进入草稿 PR #23，尚未合并或部署；下一步审阅候选代码与截图，经授权再集成。不要再次分配“从头实现重试”或撤销已完成的评审。精确源与证据见 [工程任务](INTEGRATION_READINESS.md)。

后续变更在各自分支完成，通过检查和相关审阅后进入 develop；经用户授权再更新 main。用户决定部署，A/B/C 按新的构建 SHA 配合验收。正式集成、历史隔离组合、视觉截图与在线结果分别记录适用 SHA，不能相互替代；不自动合并或发布。

## 后续课程交付

公开 URL、两条真实线上流程与关键异常已有验证记录。[课程材料包](delivery/README.md)保留为 12 月 7 日的事实稿；按用户最新安排，定稿、本人反思与答辩演练等工程完成后再做，本轮不更新材料正文或声称演练通过。[12 月 7 日隔离审查](reviews/RELEASE_REVIEW_2026-12-07.md)保留当时 head 与结果；[当时同步记录](development/A-develop-sync-2026-12-08.md)保留其工程基线与回归；当前以 [#21 复核](reviews/BOOKING_PR21_REVIEW_2026-12-08.md)和 [新生产记录](PRODUCTION_ACCEPTANCE_2026-12-08.md)为准，不用历史截图或线上 PASS 替代新提交验证。不要修改此前 Todo/W13 或其他无关项目。
