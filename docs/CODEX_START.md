# Codex / 从当前集成基线继续

当前基线 main 为 `7070c37`，develop 为 `96d44ef`，PR #23/#24 已合并并由 Cloudflare Git 集成发布。12 月 8 日线上核心流程通过，全量 106/107 的主题图加载问题保留；当前按用户要求直接修复该问题，见 [静态图片加载收尾](development/A-static-image-loading-2026-12-10.md)。用户已授权本轮验证通过后的合并与部署，不需要再次将普通工程问题转交 B。课程材料定稿、本人反思与演练仍后置。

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

预约展示收尾已由 A 在用户授权下完成，并通过 #23/#24 正式集成。当前新修正仅限定稳定 Worker 的静态请求边界及一项回归；不改 B/C、UI 构图、业务 API 或既有测试。精确范围及旧红/新绿见 [修正记录](development/A-static-image-loading-2026-12-10.md)。按实际新 SHA 验证候选与生产，不拿旧版 PASS 代替；不增加新功能。

## 后续课程交付

公开 URL、两条真实线上流程与关键异常已有验证记录。[课程材料包](delivery/README.md)保留为 12 月 7 日的事实稿；按用户最新安排，定稿、本人反思与答辩演练等工程完成后再做，本轮不更新材料正文或声称演练通过。[12 月 7 日隔离审查](reviews/RELEASE_REVIEW_2026-12-07.md)保留当时 head 与结果；[当时同步记录](development/A-develop-sync-2026-12-08.md)保留其工程基线与回归；当前以 [#21 复核](reviews/BOOKING_PR21_REVIEW_2026-12-08.md)和 [新生产记录](PRODUCTION_ACCEPTANCE_2026-12-08.md)为准，不用历史截图或线上 PASS 替代新提交验证。不要修改此前 Todo/W13 或其他无关项目。
