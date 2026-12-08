# 成员 C 履约评价交付证据

更新于 2026 年 12 月 8 日。成员 C 已完成预约列表、详情、确认完成、评价、历史回看和部署验收工具。PR #6 已合入 `develop`，随后随 PR #11 进入 `main`。以下记录供小组文档、个人报告和答辩引用，代码实现、测试与证据整理包含 Codex 协助。本人判断和反思由成员 C 核实后单独撰写。[成员分工](../tasks/C-fulfillment.md) · [PR #6](https://github.com/DakerDack/skillswap-campus/pull/6) · [PR #11](https://github.com/DakerDack/skillswap-campus/pull/11)

## 实现与协作

| 提交                                                                      | 交付与验证                                                                                                                                                                                                                                                                |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`c4c2a00`](https://github.com/DakerDack/skillswap-campus/commit/c4c2a00) | 完成预约列表筛选、详情的角色和状态判断、评价与历史。浏览器测试覆盖 offer、need、身份切换时的延迟响应、越权、重复评价以及失败后保留草稿。                                                                                                                                  |
| [`6f6cf5f`](https://github.com/DakerDack/skillswap-campus/commit/6f6cf5f) | 将已包含 A 和 B 的 `develop` 基线合入 C 分支，验证真实发布到评价的两条流程，以及时段冲突、拒绝和取消。[联调 Issue #5](https://github.com/DakerDack/skillswap-campus/issues/5) · [合入分支后的 CI](https://github.com/DakerDack/skillswap-campus/actions/runs/47526798400) |
| [`e99b442`](https://github.com/DakerDack/skillswap-campus/commit/e99b442) | 复用公共按钮和反馈组件，评分与评价内容的错误和对应字段关联。验证 1440、375 和 320 像素宽度下的鼠标、触屏或键盘操作。[C 界面截图](../ui/fulfillment-evidence/) · [CI](https://github.com/DakerDack/skillswap-campus/actions/runs/47527981859)                              |
| [`46c9914`](https://github.com/DakerDack/skillswap-campus/commit/46c9914) | 增加指定站点的部署验收。先验证深链、稳定 Worker 和真实 Mock 响应，再执行两条完整流程。浏览器会阻断并报告同源 `/api` 的真实网络请求。[验收命令](../../README.md#上线验收) · [CI](https://github.com/DakerDack/skillswap-campus/actions/runs/47627093237)                   |

预约详情复用公共 `bookingActions(onChanged)` 插槽。B 成功接受、拒绝或取消后触发 C 重新读取预约。C 根据 API 提供的需求者 ID 判断谁可以确认完成和评价，两种供需方向使用同一套履约逻辑。[预约详情](../../src/features/fulfillment/BookingDetail.tsx) · [公共契约](../../CONTRACT.md)

## 测试与答辩演示

- 提交 `46c9914` 的 GitHub CI 通过 89 项单元测试和 97 项浏览器测试。数量包含三个模块及共享基础，来源是该次完整检查。[CI 日志](https://github.com/DakerDack/skillswap-campus/actions/runs/47627093237/job/146010909523)
- 部署验收配置在本机生产预览通过 16 项。故障对照分别让稳定 Worker 路径返回 HTML，并让 Worker 尝试把 Mock API 请求发往真实网络。前者阻止后续流程运行，后者被拦截并令验收失败。[部署用例](../../e2e/deployment.online.ts) · [网络检查](../../e2e/online-fixtures.ts)
- 演示流程从发布 offer 开始，切换账号申请，切回发布者接受，再用实际需求者完成、评价并从个人中心回看。用 need 重复执行，展示角色随供需方向变化。可补演时段冲突后保持待处理，或评价网络失败后保留输入再重试。[两条流程与冲突](../../e2e/smoke.spec.ts) · [C 的边界用例](../../e2e/fulfillment.spec.ts)

## 正式集成与公开部署验收

- PR #6 首次合入 `develop` 的提交为 `3b5ef6c`，B/C 的预约接缝由此进入正式分支。`main` 的 `45ca981` 通过 89 项单元测试和 97 项浏览器测试。[初次集成 CI](https://github.com/DakerDack/skillswap-campus/actions/runs/47747594221) · [main CI 日志](https://github.com/DakerDack/skillswap-campus/actions/runs/47753096423/job/146410246395)
- Cloudflare Pages 的部署检查将固定地址关联到 `main` 的 `45ca9813bfd68da22434be03ceb4d391091e5578`。项目域和固定地址都可通过 HTTPS 直接访问。两处公开地址返回的 15 项构建产物逐字节一致，覆盖首页、入口 JS/CSS、Worker、字体与图片。[项目域](https://skillswap-campus-d8x.pages.dev/) · [固定部署](https://44929f30.skillswap-campus-d8x.pages.dev/) · [部署检查](https://github.com/DakerDack/skillswap-campus/runs/146423645591)
- 2026 年 12 月 7 日，使用 Playwright 和 Edge 158 在项目域完成 `journeys` 及依赖的 `deployment` 检查，16 项通过（50.7 秒）。覆盖帖子和预约深链刷新、同源稳定 Worker、Mock API 无真实网络请求、身份切换、刷新恢复种子、两条从发布到评价及历史的流程，以及时段冲突、拒绝和取消。[验收命令](../../README.md#上线验收) · [部署检查用例](../../e2e/deployment.online.ts) · [完整流程](../../e2e/smoke.spec.ts)
- 使用本机代理访问固定地址的一轮通过 14 项，帖子详情和 Mock 重置用例在刷新时因等待页面资源超时。通过的 16 项使用独立 Edge 测试进程直连项目域，保留原配置的验收断言。

演示身份的数据在当前标签页内存中共享，整页刷新恢复种子。团队已确认 Cloudflare Pages 项目域为课程文档首页的正式演示入口。后续部署由用户本人负责。C 维护测试与 CI，并按实际发布提交复验线上站点。Issue #14 记录的是早期 Vercel 备选方案。[正式演示](https://skillswap-campus-d8x.pages.dev/) · [团队确认](https://github.com/DakerDack/skillswap-campus/pull/12) · [部署 Issue #14](https://github.com/DakerDack/skillswap-campus/issues/14)

## AI 协作案例候选

每个案例给出已发生的任务、AI 协助和可查验的结果。个人报告可据此补充成员 C 当时如何判断、用了什么依据，以及下一次会如何调整。

| 任务和情境                                       | Codex 协助与实际验证                                                                                                                                                                                                                                                            | 成员 C 可核实的判断                                        |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| 切换身份后，前一账号的异步响应可能覆盖预约数据。 | 将列表读取与当前身份绑定。浏览器测试延迟前一账号的响应，切换身份后再释放旧响应，验证只展示当前账号的数据。[身份切换测试](../../e2e/fulfillment.spec.ts) · [实现提交](https://github.com/DakerDack/skillswap-campus/commit/c4c2a00)                                              | 如何区分请求慢与身份隔离失败，以及为什么特意让旧响应晚到。 |
| B 变更预约状态后，C 详情需要保持同步。           | 将现有成功回调接到 C 的重新读取逻辑。集成后实跑接受、拒绝、取消及冲突，检查详情状态和可执行操作。[B 的确认](https://github.com/DakerDack/skillswap-campus/issues/5#issuecomment-7435757522) · [集成 CI](https://github.com/DakerDack/skillswap-campus/actions/runs/47526798400) | 如何判断何时重新读取，以及操作失败时为何保持原状态。       |
| 评价表单采用公共反馈后，原有错误文案仍应可定位。 | 为评分与评价文本关联各自的错误描述。更新预约不存在用例的定位，继续精确检查原错误文案，并验证桌面与窄屏操作。[视觉提交](https://github.com/DakerDack/skillswap-campus/commit/e99b442) · [窄屏反馈截图](../ui/fulfillment-evidence/review-error-320.png)                          | 如何区分可访问的业务错误提示和同一区域内的视觉装饰。       |
| 站点成功显示页面时，深链或 Mock 仍可能配置有误。 | 增加独立验收配置。先检查原始响应和浏览器 Worker，再执行完整流程。用错误返回 HTML 和受控 Worker 网络转发验证失败路径。[部署提交](https://github.com/DakerDack/skillswap-campus/commit/46c9914) · [验收实现](../../playwright.online.config.ts)                                   | 为什么只检查 HTTP 成功或页面标题，还不足以判断发布可用。   |

## 技术决策记录候选

### B 操作成功后由 C 重新读取预约

同一详情页由 B 执行预约响应，由 C 展示预约与评价。可以让 B 将更新后的实体直接传给 C，减少一次读取，这会扩大跨模块接口。C 分支遵循公共契约，通过无参 `onChanged()` 回调重新读取，在请求成功后展示共享 API 的最新结果。代价是每次成功操作多一次查询。现有端到端用例验证成功后即时同步和冲突失败时状态不变。[公共契约](../../CONTRACT.md) · [集成测试](../../e2e/smoke.spec.ts)

### 发布验收先检验静态站点和 Mock，再运行完整流程

仅检查 HTTP 响应可以发现错误 MIME 或路由，但无法确认浏览器由稳定 Worker 提供 Mock。直接在目标运行写入流程也可能在 Mock 未接管时触发真实网络请求。C 分支使用两个 Playwright 项目，先只读验证深链和 Worker，再以网络检查保护完整流程。维护者需要提供已部署的根地址，并从部署平台记录实际构建提交。故障对照已在本机生产预览验证。[上线验收配置](../../playwright.online.config.ts) · [验收用例](../../e2e/deployment.online.ts)

## 后续集成与课程材料

- B 已正式通过两项后续改动的评审。预约详情去重和帖子摘要重试分别合入 `develop` 的 `94876dc` 和 `ccba30b`。去重 CI 通过 89 项单元测试和 98 项浏览器测试，重试 CI 通过 89 项单元测试和 99 项浏览器测试。[预约详情评审](https://github.com/DakerDack/skillswap-campus/pull/10#pullrequestreview-6220822641) · [去重合并](https://github.com/DakerDack/skillswap-campus/commit/94876dca05524d01bc551f5d63dca4d94557f0c1) · [摘要重试评审](https://github.com/DakerDack/skillswap-campus/pull/16#pullrequestreview-6220823088) · [重试合并](https://github.com/DakerDack/skillswap-campus/commit/ccba30bba74b8b6e1a28258cb9ba2911d7eeb024)
- 课程第 3 至 6 部分可引用上述实现、协作、测试和决策记录。小组报告已填写 Cloudflare 入口，成员各自核实个人事实稿、独立撰写判断与反思，并按答辩脚本演练。[小组报告草稿](https://github.com/DakerDack/skillswap-campus/blob/f2f35d600ffab2acb5cc967282b6b0fdba5d718f/docs/delivery/TEAM_REPORT.md) · [C 个人报告事实稿](https://github.com/DakerDack/skillswap-campus/blob/f2f35d600ffab2acb5cc967282b6b0fdba5d718f/docs/delivery/C_REPORT.md) · [课程说明第 11–18 页](../reference/Web编程期末大作业说明.pptx)
