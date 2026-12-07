# Codex / 从当前集成基线继续

当前阶段是**交付收尾**。截至 2026-12-07，A 的供需与 Creative 公共视觉、B 的预约、C 的履约评价和历史均已合入 develop `3b5ef6c`；[PR #11](https://github.com/DakerDack/skillswap-campus/pull/11) 已发布到 main `271cb0c`，代码内容相同。main CI 为 89 项单元、97 项浏览器通过，两条完整流程不再因占位跳过。公开部署、最终跨页视觉与课程材料仍须分别验收。按 [当前交付准备](INTEGRATION_READINESS.md) 推进，早期准备记录保留历史适用范围。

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

B PR #8、A PR #9 和 C PR #6 均已合入，现有 main 可直接用于部署验收。A 同步当前文档、整理 [个人贡献与协作证据](development/A-contribution-evidence.md)，并维护既有视觉规范；B 收尾预约控件、字段反馈和读取失败重试；C 负责公开部署、线上检查和 PR #10 的详情事实去重。PR #10 的 B 侧方向已确认，仍需由作者将 base 改为 develop 后重新验证并完成审查。

这些任务可以并行。后续变更在各自 feature 分支完成，通过检查和相关审阅后进入 develop；经用户授权再更新 main。正式集成、历史隔离组合、视觉截图与在线结果分别记录适用 SHA，不能相互替代；不自动合并现有草稿。

## 后续课程交付

本地/CI 的两条真实业务流程与关键异常已具备验证记录；公开 URL 及线上重复验证、八章小组文档、每人报告、3–5 条真实 ACU、关键 ADR 与答辩仍需完成。个人贡献、判断和协作案例必须由实际工作留痕，不预填本人尚未核实的理解或反思。不要修改此前 Todo/W13 或其他无关项目。
