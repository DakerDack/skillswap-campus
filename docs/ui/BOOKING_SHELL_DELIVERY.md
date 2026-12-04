# A：预约路径公共壳接入

2026-12-04，用户授权 A 推进公共壳和共享视觉层。基线 `9409d85`，工作分支 `feature/skills`，目标 develop；本轮不修改 B/C，也不合并其分支。

## 实际修改

- 公共 App 对现有 `/bookings`、`/bookings/:id` 使用已验收 Creative 主题，统一品牌字标、纸色背景、导航、容器、页脚、焦点与原生下拉渐进增强。
- 仅预约路径的 `main` 添加 `creative-workflow-main`。新的公共 CSS 提供桌面 32px、手机 24px 上下内边距，修正实拍发现的标题、返回入口贴近导航的问题；不以 B/C 的私有类名覆盖其布局。
- 首页、探索和 A 表单、详情构图不变。URL、Routes 定义、身份、API、状态、权限和插槽组合不变；未知路径保留原 404 外观。影响已先说明并记录到 CONTRACT。
- B/C 可以在自己的展示中采用现有圆环按钮、详情链接、原生下拉和 `CreativeFeedback`，无需新库或 A 私有 CSS。整页由公共壳保持一个主题根节点，不能在模块内重复嵌套；方法见 [控件采用说明](CREATIVE_COMPONENTS.md)。

本次是公共壳接入，不是 B/C 内部页面完整改版。其蓝色按钮、字段错误关联、重复事实区及自约旧断言仍按各自任务处理，没有通过全局 CSS 将这些问题遮盖。

## 截图来源与实际效果

正式基线中的 B/C 仍为占位。为了查看真实组合，本轮在隔离副本中使用 B `8ec84df` 的预约模块与 C `c4c2a00` 的履约模块，再加入本轮 A 公共壳。17 个 B/C 源文件与其提交逐字校验，未改源码或原测试；没有 Git 合并，不将隔离运行称为正式部署或已合入 develop。

| 材料                 | 截图                                                                                                                                               |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 375px 公共壳前后对照 | [对照](booking-shell-evidence/shell-comparison.png)                                                                                                |
| 真实预约列表         | [1440](booking-shell-evidence/overview-1440.png)、[1280](booking-shell-evidence/overview-1280.png)、[375](booking-shell-evidence/overview-375.png) |
| 真实预约详情         | [1440](booking-shell-evidence/pending-1440.png)、[375](booking-shell-evidence/pending-375.png)                                                     |
| 真实评价页面         | [320](booking-shell-evidence/review-320.png)                                                                                                       |
| 主题下原生选项       | [状态筛选](booking-shell-evidence/status-picker-375.png)、[评分](booking-shell-evidence/rating-picker-375.png)                                     |

截图来自真实 Chrome 生产构建，对照只编排修改前后截图，不重绘页面像素。C 已有的 `.creative-preview` 局部规则会在新主题范围内生效，其他内部卡片/按钮仍保持原实现，不能据截图声称全部视觉已完成。

## 正式 A 分支检查

`npm run check` 退出 0，见 [完整输出](booking-shell-evidence/check.txt)：类型、ESLint、Prettier、4 文件 60 项 Vitest 和生产构建通过。API/Mock 语句覆盖率 98.33%，不代表整个 UI。主 JS 536.30kB，保留原有超过 500kB 的构建提示。

`npx playwright test --config node_modules/.cache/skillswap-playwright.config.mjs` 退出 0，见 [完整输出](booking-shell-evidence/e2e.txt)：**77 passed、2 skipped**。原有测试和门槛保留，新增 2 项永久公共壳检查：

1. 两条路由各 1440/1280/768/375/320 的主题、品牌、5 个导航入口、页脚、内容与导航的间距、手机点击区域与无横向溢出。
2. 身份保持、Tab/Enter 导航、真实 API 返回的预约角色/状态、页脚返回、深层路由整页刷新、尾斜线及未知子路径的 404 主题边界。

新增检查先在旧代码中实际失败，原因是预约路径只有 `site-shell` 而无主题，见 [red.txt](booking-shell-evidence/red.txt)。修复后同一断言通过。两个 skip 仍对应基线尚未合入 B/C 的完整业务流程，不计通过。

首次完整检查曾扫描到先前审查副本放在 artifacts 中的生成文件，导致 ESLint 报错；将自己的副本安全移到工具缓存并修正本地报告链接后，用原命令完整重跑，未更改 ESLint 或其他检查规则。缓存中的 TypeScript 测试又受到 Node 加载限制，因此隔离测试逐字复制到独立测试目录运行；这两次准备问题均不算通过，也没有修改 B/C 测试断言。

## 隔离组合与控件验证

隔离副本生产构建成功，见 [构建输出](booking-shell-evidence/integration-build.txt)。最终组合运行 `npx playwright test --config node_modules/.cache/booking-shell-integration.config.mjs`，见 [完整输出](booking-shell-evidence/integration-e2e.txt)：**95 passed、1 failed、0 skipped**，退出 1。唯一失败仍为 B 期待作者看见内部自约提示的旧断言；A 对作者隐藏预约申请区域。本轮未修改或跳过该用例，不声称组合版本全绿。

两条从发布到预约、接受、需求者确认、评价与历史的完整流程，时段冲突，以及拒绝/取消后 C 无刷新同步等均在隔离组合通过。此结果不等于 B/C 已合入正式分支。

[真实浏览器记录](booking-shell-evidence/integration-browser-check.json) 包含 41 组页面、状态与长文本检查：1440/1280/768/375/320 无横向溢出、`pageErrors=[]`；375px 键盘完成并评价、320px reduced-motion 触屏申请并进入真实预约详情成功。触屏是 Chrome 仿真，不是物理设备验证。B 原 41px 按钮也如实保留为待办，未因公共壳接入宣称其达标。

[原生下拉记录](booking-shell-evidence/picker-check.json) 确认主题增强后状态筛选 Escape 不改变已选值，筛选 ACCEPTED 返回两条真实数据；评分可用 Space/End/Enter 选择 5 分，再实际提交评价。没有改成自制菜单或自建键盘模型。

[源码范围核对](booking-shell-evidence/source-check.json) 确认 B/C、所有 feature、共享 API/contracts/Mock/session、默认及 Creative 反馈、素材、依赖、原有 12 个 E2E 文件、原 App 其他样式和首页均不变；Routes 与插槽组合保持一致。本轮只新增预约主题匹配、公共容器间距、2 项测试和文档证据。

本地原始材料位于 `artifacts/creative-edition/booking-shell/`；隔离产品副本位于 `node_modules/.cache/bc-audit-snapshot/`，不入库。截图完成后关闭临时预览，保留用户的最终视觉与代码审查机会；本轮提交和 PR 不自动合并。
