# Codex / 从当前集成基线继续

当前阶段是**工程收尾与集成审查**。用户已确认 [Cloudflare Pages 生产站](https://skillswap-campus-d8x.pages.dev)；2026-12-07 的 [实际生产验收](PRODUCTION_ACCEPTANCE.md)对应 main `45ca9813bfd68da22434be03ceb4d391091e5578`，结论 PASS。A/B/C 三个模块与 offer/need 两条完整流程均已上线，原全量 97 项用例在线通过，桌面与 375px journeys 各 16 项通过。2026-12-08 的最新 develop 为 `3e4a723`，包含后续修复，尚不等于 main 或生产。**后续部署由用户本人负责**。先完成工程收尾与回归，材料定稿、个人反思和答辩演练后置；当前任务见 [交付准备](INTEGRATION_READINESS.md)，历史验证保持原适用范围。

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

B PR #8、A PR #9 和 C PR #6 均已合入。A 在现有 PR #12 同步最新 develop、更新工程状态与原评审项；B 的 #17 已补申请区网络读取重试、时间字段错误关联及 44px 触控尺寸，剩余为品牌视觉和响应区读取恢复；C 维护测试/CI 和最终工程回归，不再重复分配已完成的摘要重试或部署文字修正。

PR #10、#16、#15、#17 已分别合入 develop `94876dc`、`ccba30b`、`97120e6`、`3e4a723`。#15 已按 Cloudflare/用户部署更新当前分工；#16 是 C 的帖子摘要重试，#17 是 B 申请区自己的帖子读取重试，二者读取位置不同。A #12 仍待最新提交复审，不能将其原提交上的“请求修改”视为已撤销。相关证据与最新任务以 [交付准备](INTEGRATION_READINESS.md)为准。

这些任务可以并行。后续变更在各自分支完成，通过检查和相关审阅后进入 develop；经用户授权再更新 main。用户决定部署，A/B/C 按新的构建 SHA 配合验收。正式集成、历史隔离组合、视觉截图与在线结果分别记录适用 SHA，不能相互替代；不自动合并或发布。

## 后续课程交付

公开 URL、两条真实线上流程与关键异常已有验证记录。[课程材料包](delivery/README.md)保留为 12 月 7 日的事实稿；按用户最新安排，定稿、本人反思与答辩演练等工程完成后再做，本轮不更新材料正文或声称演练通过。[12 月 7 日隔离审查](reviews/RELEASE_REVIEW_2026-12-07.md)保留当时 head 与结果；[本轮同步与评审核对](development/A-develop-sync-2026-12-08.md)记录最新工程基线及实际回归，不用历史截图或线上 PASS 替代新提交验证。不要修改此前 Todo/W13 或其他无关项目。
