# B · 匹配与预约 · 迭代记录

**分支**：`feature/matching` ｜ **业务归属**：`src/features/booking/**` ｜ **负责人**：成员 B（GitHub `Mikeys5s`）
**仓库**：`DakerDack/skillswap-campus` ｜ **本地路径**：`D:\web大作业\skillswap-campus`

## 记录规则

1. 每次变更（代码、文档、接口、测试、分支操作）都在「迭代记录」**追加**一条，不改写历史条目。
2. 每条包含：日期、类型、内容、影响范围、验证结果（命令 + 实际输出）。
3. 待办统一用编号 `B-xx` 引用。
4. 完成声明必须对应真实执行过的命令与输出；没跑就写「未运行」，不虚报。
5. 公共契约（类型 / API / Mock / 路由）变更时，同步更新 `CONTRACT.md` 并注明影响成员。

## 当前状态

| 项       | 值                                                                 |
| -------- | ------------------------------------------------------------------ |
| 阶段     | **M1–M4 已推送；M5 集成验证通过（develop `e86b2d5` + B），待合并** |
| 最后更新 | 2026-12-05                                                         |
| 本地环境 | Node v24.19.0 / npm 11.17.0                                        |
| 基线检查 | 集成树 `npm run check` 全绿；booking + smoke 18 passed / 2 skipped |
| 开发服务 | `npm run dev` → http://localhost:5173/                             |
| 当前分支 | `feature/matching`；本地 `2123230`（e2e 调整）待推送               |
| 已知阻塞 | git 拉取 develop 大包在本机网络被截断，改走 API 快照验证与 PR 合并 |

## 已完成（准备阶段）

| 编号 | 事项                  | 结果                                                                       |
| ---- | --------------------- | -------------------------------------------------------------------------- |
| B-01 | GitHub 凭据与仓库访问 | ✅ gh 登录 `Mikeys5s`，仓库 WRITE 权限，已 clone 并切到 `feature/matching` |
| B-02 | 邮箱归属              | ✅ `1634139861@qq.com` 已验证，commit 可归属本人                           |
| B-03 | 依赖与基线            | ✅ `npm ci` 258 包 0 漏洞；`npm run check` 通过                            |

## 待办清单

> 状态：⬜ 未开始 / 🟡 待验收 / ✅ 完成 / ⛔ 阻塞

### 一、BookingRequest（申请预约）

| 编号 | 优先级 | 事项                             | 验收要点                                                                     | 状态 |
| ---- | ------ | -------------------------------- | ---------------------------------------------------------------------------- | ---- |
| B-10 | P1     | 读取帖子 `getListing(listingId)` | loading、NOT_FOUND、下架（`active=false`）、自己的帖子四种情况分别有正确 UI  | 🟡   |
| B-11 | P1     | 预约表单                         | 时间用 `datetime-local` → 转带时区 ISO；必须是未来；留言可空                 | 🟡   |
| B-12 | P1     | 提交 `createBooking`             | 提交中禁用按钮；成功显示预约结果；失败显示 `error.message`、保留输入、可重试 | 🟡   |
| B-13 | P1     | 身份切换                         | 切换 `activeUserId` 后重新读取；用请求序号/取消标记忽略过期响应              | 🟡   |
| B-14 | P2     | 成功后去向                       | 按 D1：停留原页显示成功卡片 + 「查看预约详情」链接                           | 🟡   |

### 二、BookingActions（接受 / 拒绝 / 取消）

| 编号 | 优先级 | 事项                             | 验收要点                                                                                              | 状态 |
| ---- | ------ | -------------------------------- | ----------------------------------------------------------------------------------------------------- | ---- |
| B-20 | P1     | 读取预约 `getBooking(bookingId)` | loading、NOT_FOUND、FORBIDDEN、终态分别有正确 UI                                                      | ✅   |
| B-21 | P1     | 按钮矩阵                         | PENDING：receiver 见接受/拒绝，sender 见取消；ACCEPTED：双方见取消；终态无操作                        | ✅   |
| B-22 | P1     | 状态变更调用                     | `respondBooking(id,'accept'/'reject')`、`cancelBooking(id)`；**成功才调用 `onChanged()`**，失败不调用 | ✅   |
| B-23 | P1     | 提交态与错误                     | 提交中禁用对应按钮；失败显示错误且不出现成功状态；身份切换后重读                                      | ✅   |
| B-24 | P2     | 时间与角色展示                   | 本地时区显示时间；展示 60 分钟区间；按 `providerId/consumerId` 展示角色，不硬编码 sender              | ✅   |

### 三、公共反馈与跨模块

| 编号 | 优先级 | 事项                | 验收要点                                                                                                  | 状态 |
| ---- | ------ | ------------------- | --------------------------------------------------------------------------------------------------------- | ---- |
| B-30 | P1     | 六类错误统一展示    | INVALID_INPUT / FORBIDDEN / CONFLICT / INVALID_STATE / NOT_FOUND / NETWORK_ERROR 都有可读文案，不静默吞掉 | ✅   |
| B-31 | P2     | 公共 API / MSW 维护 | 仅在有变更时同步 `CONTRACT.md`、类型、handlers、种子、测试，并告知成员                                    | ⬜   |
| B-32 | P2     | 不越界              | 不修改 `App.tsx`、不建模块内状态仓库、不导入其他成员内部组件                                              | ✅   |

### 四、测试与集成

| 编号 | 优先级 | 事项                                      | 验收要点                                                     | 状态    |
| ---- | ------ | ----------------------------------------- | ------------------------------------------------------------ | ------- |
| B-40 | P1     | 单元测试 `src/features/booking/*.test.ts` | 表单校验、按钮矩阵、错误处理、身份切换；不复制 Mock 实现凑数 | ✅      |
| B-41 | P1     | E2E `e2e/booking.spec.ts`                 | 预约创建 + 状态变化 + 至少一条拒绝路径；断言真实点击与反馈   | ✅      |
| B-42 | P2     | 冲突 / 重复 / 终态回归                    | 自己的帖子、重复提交、过去时间、越权、时段冲突、终态操作     | ✅      |
| B-50 | P3     | 合并 develop                              | 小步合并；全量 `npm run check` + 相关 Playwright 通过        | ⬜      |
| B-51 | P3     | 与 C 的 `onChanged` 联调                  | C 的详情页完成后，验证操作成功无需手动刷新即更新             | ⛔ 等 C |

### 五、课程交付（团队共同，非 B 独有）

| 编号 | 事项                                    | 状态 |
| ---- | --------------------------------------- | ---- |
| D-01 | 公开在线部署与深层路由 / 生产 Mock 验证 | ⬜   |
| D-02 | 两条真实业务流程端到端验收              | ⬜   |
| D-03 | 八章小组文档、个人报告                  | ⬜   |
| D-04 | 3–5 条真实 ACU、关键 ADR、答辩材料      | ⬜   |

## 计划（已确认）

| 里程碑 | 内容                               | 产出                                                      | 状态 |
| ------ | ---------------------------------- | --------------------------------------------------------- | ---- |
| M1     | BookingRequest 只读 + 表单骨架     | 能从 `/listings/listing-photo` 成功创建一条 PENDING 预约  | ✅   |
| M2     | BookingActions 按钮矩阵 + 状态流转 | `pending-offer` 可接受/拒绝/取消；`accepted-offer` 可取消 | ✅   |
| M3     | 错误、边界、身份切换补齐           | 六类错误与 B-42 场景全部有真实反馈                        | ✅   |
| M4     | 测试补齐                           | 单测 + `e2e/booking.spec.ts` 通过                         | 🟡   |
| M5     | 合并与联调                         | 合入 `develop`，与 C 验证 `onChanged`                     | ⬜   |

## 已确认决策

| 编号 | 决策                                                                         |
| ---- | ---------------------------------------------------------------------------- |
| D1   | 预约成功后停留原页显示成功卡片，并提供「查看预约详情」链接到 `/bookings/:id` |
| D2   | 时间输入使用原生 `datetime-local`，提交时 `toISOString()` 转 UTC             |
| D3   | 取消不做二次确认；拒绝不需要填写理由（契约无理由字段）                       |
| D4   | 错误提示使用内联文本 + `role="alert"`，不引入 toast 依赖                     |
| D5   | 复用 `styles.css` 现有视觉语言，模块内新增 `booking.css` 局部样式            |
| D6   | 本迭代记录提交到 `feature/matching`，作为个人贡献证据                        |
| D7   | UI 审美由成员 A 统一负责；B 专注业务逻辑与状态正确性，样式从简、语义优先     |

## 迭代记录

### 2026-12-03

| 类型 | 内容                                                                                                                                                                                                                           | 影响范围                                         | 验证                                                                                    |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------ | --------------------------------------------------------------------------------------- |
| 环境 | 配置 gh 登录（`Mikeys5s`）与 git credential helper                                                                                                                                                                             | 本机                                             | `gh auth status` 成功；`git ls-remote` 可读远端                                         |
| 仓库 | clone 仓库并新建跟踪分支 `feature/matching`                                                                                                                                                                                    | 本地                                             | `git status -sb` 显示与 origin 同步                                                     |
| 文档 | 阅读 `CONTRACT.md`、`docs/tasks/B-booking.md`、`docs/CODEX_START.md`、`src/shared/*`                                                                                                                                           | 无代码变更                                       | —                                                                                       |
| 工程 | `npm ci` + `npm run check`                                                                                                                                                                                                     | 本地 `node_modules`（不入库）                    | 258 包；check 全绿；build 1.13s                                                         |
| 文档 | 新建本迭代记录文件                                                                                                                                                                                                             | `docs/ITERATION_B.md`                            | 未提交（待验收）                                                                        |
| 代码 | 新增 `logic.ts`：本地时间↔UTC、未来时间校验、状态文案、格式化                                                                                                                                                                  | `src/features/booking/logic.ts`                  | typecheck / lint 通过                                                                   |
| 代码 | 实现 `BookingRequest`：读取帖子、禁止申请自己/下架帖子、表单提交、成功卡片、失败保留输入、身份切换重读、丢弃过期响应                                                                                                           | `BookingRequest.tsx`、`index.tsx`、`booking.css` | typecheck / lint / format 通过；`npm test` 46 passed；`npm run check` 全绿；build 1.10s |
| 验证 | 浏览器实跑 `/listings/listing-photo`：demo-a 显示「这是你发布的帖子」；切到 demo-b 出现表单；提交后显示「预约申请已提交 / booking-1 / 待处理 / 2026/12/04 10:00（60 分钟）」及详情链接；无效时间显示「请选择有效的预约时间。」 | 运行中应用                                       | DOM 文本与快照核对（截图接口在本机超时，未取得图片）                                    |
| 说明 | `BookingActions` 保持占位，留待 M2                                                                                                                                                                                             | `BookingActions.tsx`                             | e2e 插槽文字仍包含 `accepted-offer`                                                     |
| 提交 | M1 验收通过后提交到本地 `feature/matching`                                                                                                                                                                                     | 6 个文件                                         | `566229b feat(booking): implement booking request flow (M1)`                            |
| 决策 | 队友 A 明确：UI 审美由 A 负责，B 重点搭建业务；记为 D7                                                                                                                                                                         | 协作约定                                         | —                                                                                       |
| 代码 | `logic.ts` 增加 `getBookingPermissions`（PENDING/ACCEPTED/终态权限矩阵）与 `isTerminalStatus`                                                                                                                                  | `logic.ts`                                       | typecheck / lint 通过                                                                   |
| 代码 | 实现 `BookingActions`：读取预约、按身份和状态渲染按钮、接受/拒绝/取消、提交中禁用、成功才调 `onChanged()`、失败保留状态、身份切换重读并丢弃过期响应                                                                            | `BookingActions.tsx`、`booking.css`              | typecheck / lint / format / `npm test` 46 passed / `npm run check` 全绿 / build 1.16s   |
| 验证 | 浏览器实跑：`pending-offer` demo-a 见接受+拒绝、demo-b 见取消；接受后变「已接受」且双方可取消；`accepted-offer` demo-b 取消后变「已取消」；`completed-offer` 显示终态提示、无按钮                                              | 运行中应用                                       | DOM 文本核对                                                                            |
| 修正 | 终态提示「该预约已已完成」修正为「该预约状态为「已完成」」                                                                                                                                                                     | `BookingActions.tsx`                             | 浏览器复验通过                                                                          |

### 2026-12-04

| 类型 | 内容                                                                                                                                             | 影响范围                                                          | 验证                                     |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- | ---------------------------------------- |
| 验收 | B 本人按验收清单核对 M2，确认通过                                                                                                                | `BookingActions`                                                  | 用户确认「没问题，验收通过」             |
| 提交 | M2 提交到本地 `feature/matching`，未 push                                                                                                        | `BookingActions.tsx`、`booking.css`、`logic.ts`、`ITERATION_B.md` | 见 `git log`                             |
| 验证 | M3 重复申请：同一申请者/帖子/时间第二次提交 → 「已有相同时段的有效申请。」                                                                       | 运行中应用（独立标签页）                                          | DOM 文本核对                             |
| 验证 | M3 接受冲突：创建与 `accepted-offer` 重叠的申请，作者接受 → 「提供者在此时段已有预约。」，状态保持「待处理」且无成功提示                         | 运行中应用                                                        | DOM 文本核对                             |
| 验证 | M3 过去时间 → 「预约时间必须晚于当前时间。」；不存在的帖子/预约 → 「帖子不存在。」/「预约不存在。」；下架帖子 → 「此帖子已下架。」               | 运行中应用                                                        | DOM 文本核对                             |
| 说明 | 越权与终态操作由按钮矩阵在 UI 层阻止（不发出请求）；`NETWORK_ERROR` 由公共客户端统一转换，留待 M4 用单测补回归                                   | —                                                                 | —                                        |
| 复核 | 推送前完整复核：`git status` 干净；`npm run check` 全绿；浏览器重跑 M1 创建/自己帖子、M2 按钮矩阵/接受、M3 重复/冲突/不存在/下架，结果与首次一致 | 全部 B 模块文件                                                   | 命令输出 + DOM 文本核对                  |
| 推送 | `git push origin feature/matching`，远端从 `1895ee1` 更新到 `3107de1`                                                                            | `origin/feature/matching`                                         | `git ls-remote` 与本地 HEAD 一致         |
| 推送 | 追加推送记录提交，远端更新到 `50a6e4b`                                                                                                           | `origin/feature/matching`                                         | `git ls-remote` 与本地 HEAD 一致         |
| 代码 | 新增 `logic.test.ts`（14 个用例）：时间解析/格式化、未来时间校验、权限矩阵、终态判断                                                             | `src/features/booking/logic.test.ts`                              | `npm test` 60 passed                     |
| 代码 | 新增 `e2e/booking.spec.ts`（8 个场景）：自己帖子、创建预约、按钮矩阵、接受、拒绝、取消、时段冲突、不存在预约                                     | `e2e/booking.spec.ts`                                             | `npm run test:e2e` 18 passed / 2 skipped |
| 工程 | 安装 Playwright Chromium（123.8 MiB）                                                                                                            | 本机 `ms-playwright`                                              | 安装成功                                 |
| 验证 | `npm run check` 全绿；修正 e2e 格式后复跑 e2e，结果仍为 18 passed / 2 skipped                                                                    | —                                                                 | 命令输出                                 |
| 说明 | 六类错误中的 `NETWORK_ERROR` 由共享 `tests/api.test.ts` 覆盖，UI 统一展示 `result.error.message`                                                 | `src/shared/api`                                                  | 现有测试通过                             |
| 复核 | M4 推送前复核：工作区干净；`npm run check` 全绿；`npm run test:e2e` 18 passed / 2 skipped                                                        | `logic.test.ts`、`booking.spec.ts`                                | 命令输出                                 |
| 推送 | `git push origin feature/matching`，远端从 `50a6e4b` 更新到 `45f7944`                                                                            | `origin/feature/matching`                                         | `git ls-remote` 与本地 HEAD 一致         |
| 协作 | 开 issue #5 并 @RyeYen，请 C 提供真实的 `onChanged` 刷新函数并同步 fulfillment 进度                                                              | GitHub issue #5                                                   | 已创建并通知 C                           |

### 2026-12-05

| 类型 | 内容                                                                                                                                       | 影响范围           | 验证                                             |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ | ------------------------------------------------ |
| 网络 | `develop` 更新到 `e86b2d5`；`git fetch` 连续 3 次在传输末尾被截断（分别差 14587 / 5785 / 1139 / 1359 字节），本地无法获得 develop 提交对象 | 本机网络           | `early EOF` / `invalid index-pack`               |
| 环境 | 改用 GitHub API 逐文件重建 develop 工作树，放入临时目录 `D:\web大作业\_m5check`（未入库）                                                  | 临时目录           | 83 个 blob 大小全部校验一致                      |
| 验证 | 集成树（develop `e86b2d5` + B 的 booking 实现）执行 `npm run check`                                                                        | `_m5check`         | 全绿（typecheck / lint / format / 单测 / build） |
| 验证 | 集成树上跑 `e2e/booking.spec.ts` + `e2e/smoke.spec.ts`                                                                                     | `_m5check`         | 18 passed / 2 skipped                            |
| 验证 | 集成树全量 e2e：80 passed，5 个超时；同一批用例以 `--timeout=120000` 复跑通过，确认是本机访问 `fonts.googleapis.com` 挂起而非集成缺陷      | `_m5check`         | 命令输出                                         |
| 说明 | 真正的 git 合并尚未完成；本地 `2123230` 待推送，建议通过 PR 由 GitHub 服务端合并 develop                                                   | `feature/matching` | 待确认                                           |
