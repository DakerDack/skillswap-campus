# Codex / 从当前集成基线继续

当前阶段是**模块集成和交付收尾**。公共工程基线、A 的供需及 Creative 公共视觉、B 的预约模块已合入 develop（B PR #8：`ba4b2d9`）；C 已在其分支提供履约评价实现，PR #6 仍为草稿。正式 develop 保留 C 占位，不代表全产品完成。按 [当前集成准备](INTEGRATION_READINESS.md) 推进，原准备阶段的记录保留为历史，不重复搭脚手架。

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

B PR #8 已经用户批准并保留历史合入。接下来推进 C PR #6 的基线同步、收尾与审查；各模块的展示收尾可以并行进行。C 正式合入 develop 后重新运行全套检查，实际验收 offer/need 两条从发布到评价及历史的流程和关键异常。隔离组合、公共壳及 Mock 的检查结果分别记录，不能代替正式集成。集成、视觉和在线验收完成后，再经用户批准进入 main。

## 后续课程交付

公开在线部署、两条真实业务流程、关键异常、八章小组文档、每人报告、3–5 条真实 ACU、关键 ADR 与答辩仍需后续完成。个人贡献、判断和协作案例必须由实际工作留痕，不预填完成记录。不要修改此前 Todo/W13 或其他无关项目。
