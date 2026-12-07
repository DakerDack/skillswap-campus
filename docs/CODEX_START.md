# Codex / 从当前集成基线继续

当前阶段是**有限修复审查与课程交付**。用户已确认 [Cloudflare Pages 生产站](https://skillswap-campus-d8x.pages.dev)；2026-12-07 的 [实际生产验收](PRODUCTION_ACCEPTANCE.md)对应 main `45ca9813bfd68da22434be03ceb4d391091e5578`，结论 PASS。A/B/C 三个模块与 offer/need 两条完整流程均已上线，原全量 97 项用例在线通过，桌面与 375px journeys 各 16 项通过。**后续部署由用户本人负责**，不再等待 Vercel 授权或由 C 重新部署。当前任务见 [交付准备](INTEGRATION_READINESS.md)，早期准备与验证记录保留历史适用范围。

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

B PR #8、A PR #9 和 C PR #6 均已合入。A 在现有 PR #12 同步 Cloudflare 现状、[个人贡献与协作证据](development/A-contribution-evidence.md)、首页过时进度说明和验收报告；B 收尾预约控件、字段反馈和读取失败重试；C 负责测试/CI、线上复验及现有修复的审查收尾。

PR #10 已改为以 develop 为目标，预约事实去重 CI 为 89 项单元、98 项浏览器通过；PR #16 已实现帖子摘要网络重试，CI 为 89/99；PR #15 已补 C 公开验收记录，CI 为 89/97。三者仍为草稿，不能写成正式分支或生产已包含，也不再将其内容从头分配为未开发任务。相关证据与最新任务以 [交付准备](INTEGRATION_READINESS.md)为准。

这些任务可以并行。后续变更在各自分支完成，通过检查和相关审阅后进入 develop；经用户授权再更新 main。用户决定部署，A/B/C 按新的构建 SHA 配合验收。正式集成、历史隔离组合、视觉截图与在线结果分别记录适用 SHA，不能相互替代；不自动合并或发布。

## 后续课程交付

公开 URL、两条真实线上流程与关键异常已经有验证记录。[课程材料包](delivery/README.md)已提供八章正文、A/B/C 个人事实稿、3–5 条真实 ACU 依据、四项 ADR 与答辩脚本，首页列出仓库与 Cloudflare 地址。各成员核实后定稿并亲自演练，不预填本人尚未核实的理解或反思。[最新本地组合审查](reviews/RELEASE_REVIEW_2026-12-07.md)已记录 #10/#16/#15、A 图标修复的精确 head、89 单元/100 浏览器/16 预览及五宽度证据；不是正式合并或新生产结果。不要修改此前 Todo/W13 或其他无关项目。
