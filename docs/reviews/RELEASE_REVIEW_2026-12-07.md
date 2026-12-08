# 待审修复与组合候选审查

日期：2026-12-07。执行者为本 chat 的 Codex，按用户“把能做的都做了”推进可独立完成的审查、验证和交付材料。本报告是实际本地审查记录，没有向其他成员发送消息、提交 GitHub approve、修改 draft 状态、合并正式分支或部署。

## 审查对象与隔离方式

| 对象       | 精确 head                                  | 内容与范围                                                             |
| ---------- | ------------------------------------------ | ---------------------------------------------------------------------- |
| A PR #12   | `52921c4147505094d29d010a97fea5a06dcfc4f7` | 已确认 Cloudflare 状态、验收证据和首页说明；包含 main 已发布的部署文件 |
| B/C PR #10 | `1bb3c1d0d667f805a96cfa1765548d4e575d9524` | 6 文件；预约事实统一 C 展示，B 保留真实响应动作                        |
| C PR #16   | `602a931581662cfcdebc59a68d5a1bf7823daea4` | 2 文件；关联帖子网络错误局部重试及两个新增回归                         |
| C PR #15   | `dffaba7b27cf7a55e06d53fcd012179ad35384bc` | 1 文档；公开验收事实与历史失败记录                                     |

从 A 分支建立本地 `codex/release-candidate-2026-12-07`，依次正常合入 #10、#16、#15；无文本冲突，保留原作者提交。初始组合 `e877abb2c1e1823105919bb2a0d0d0d6e4a25d9a` 通过原全量测试，但截图采集暴露图标 404。A 在自己的 feature 分支最小修复后，以普通 merge 纳入，最终候选为 **`3d800a400977f8914faa87f275682a1d50d1e48d`**。两个组合之间仅有 `index.html` 与 `public/favicon.svg` 的图标修复，原作者 head 均仍为祖先。未把候选推成正式 develop/main，也未将它发布到生产。当前生产仍以 [main 45ca981 的验收](../PRODUCTION_ACCEPTANCE.md)为准。

## 代码审查结论

**PR #10：已检查范围未发现阻断核心流程的问题，建议完成相关成员正式评审后集成。**

- B 的权限计算、真实 get/respond/cancel 调用、失败保留和成功后 `onChanged()` 顺序保持；只移除由 C 统一展示的事实，终态提示没有再重复状态名称。
- C 从真实 provider/consumer 构建两位参与者，再标注谁为 sender/receiver，不固定“申请者就是需求者”。保留时间、时长、状态、编号和留言，供需反向角色仍清楚。
- `.booking-details` 仍用于申请成功卡片，没有因去重删除其 CSS。新用例以“预约信息/预约响应”区域限定断言，检查事实恰好一次、角色、成功同步和冲突原状态，不是删除状态断言换取通过。

**PR #16：已检查范围未发现阻断核心流程的问题，建议正常审查后集成。**

- retry 只增加帖子读取版本，清空旧帖子读取结果，保留 booking、动作与履约权限。仅 NETWORK_ERROR 提供重试，业务权限错误保持原反馈。
- effect 清理忽略失效响应；以 listingId 对摘要设 key，父详情已经按身份/预约 key 隔离。未改实体或 API，也没有整页刷新来掩盖恢复问题。
- 新增网络失败/门控等待/最新标题恢复，以及下架权限隐藏旧标题的测试。组合中预约事实去重与独立重试同时成立。

**PR #15：事实证据可用，需修正一处当前描述。** 文档仍写“Vercel 待仓库所有者授权”；这与用户确认 Cloudflare、用户负责部署的现状不符。应改为“正式入口已确认为 Cloudflare；后续部署由用户负责，C 配合线上复验”。作者记录的代理两项刷新超时应原样保留，不能删掉后仅写通过。

A #12 的范围、原始生产证据和本次组合分开记录；没有将自查包装成独立人工审阅或其他成员批准。

## 实际组合检查

| 检查                                      | 本轮实际结果与适用范围                                                                                   |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `npm run check`                           | 最终候选 3d800a4 退出 0；类型、Lint、格式、7 文件 89 项单元与构建通过                                    |
| 原全量 Playwright                         | 3d800a4 退出 0；100 passed，0 failed/skipped/flaky，42.1s；Chrome、2 workers、零重试                     |
| 原 deployment/journeys 配置的本地预览验收 | 本地 4193，16 passed，0 failed/skipped/flaky，12.6s；包含 deployment 依赖项目及两条完整流程              |
| 五宽度实拍与交互                          | 1440/1280/768/375/320：35 个页面检查、42 个场景、48 张截图；翻转、触屏仿真、减少动态、评价和真实失败重试 |
| 控制台、请求与 Mock                       | 最终采集控制台/页面异常、失败请求、HTTP 错误与 API 外发均 0；133 个 API 响应全部来自 Worker              |
| A 单独图标修复                            | dc35253 的工程检查 89 单元与构建通过；首页、探索、预约深链图标均 200、SVG MIME，控制台无错误             |

命令与输出在本地 `artifacts/creative-edition/release-readiness-2026-12-07/`；入库关键日志与范围记录见 [组合证据](../ui/release-readiness-evidence/source-check.json)。100 个用例来自原 97 项加 #10 一项和 #16 两项，未重复造测试数量，没有删、跳过、提高超时或放宽作者断言。覆盖率 98.33% 语句仍仅针对 API/Mock。候选主 JS 554.23 kB，保留原体积警告。

实际命令（缓存适配仅设置绝对目录、已安装 Chrome、2 workers 与零重试，不改原测试和断言）：

```powershell
npm run check
npm run test:e2e -- --config node_modules/.cache/skillswap-playwright.config.mjs --retries=0 --reporter=line,json
$env:SKILLSWAP_RELEASE_URL = 'http://127.0.0.1:4193'
npx playwright test --config node_modules/.cache/release-online.config.mjs --project journeys --reporter=line,json
node node_modules/.cache/release-capture.mjs
```

[工程输出](../ui/release-readiness-evidence/combination-check.txt)、[100 项输出](../ui/release-readiness-evidence/combination-e2e.txt)、[16 项预览输出](../ui/release-readiness-evidence/preview-acceptance.txt)均来自最终候选。这轮没有重新执行完整生产测试，以上本地预览结果不能称为新修复已线上通过。原配置和未跟踪的适配副本见本地工件，使用标准安装的 Chromium 可直接运行仓库原配置。

### 真实发现的图标缺陷与最小修复

初始采集因浏览器隐式请求 `/favicon.ico` 返回 404 而失败；[错误记录](../ui/release-readiness-evidence/browser-check-favicon-red.json)保留控制台位置和状态。这不是 Mock API、Worker 生命周期或部署权限失败。A 提交 `dc35253114e3336e576aac4c42471200780a0b9a` 在 HTML 明确引用已有双斜线品牌的本地 SVG，未添加业务、依赖或错误过滤。[A 独立检查](../ui/release-readiness-evidence/favicon-check.json)与候选完整重跑均无该错误，两个临时预览端口 4187/4193 已关闭。当前生产尚未包含此修复。

### 截图观察与剩余视觉差异

- [1440px 预约详情](../ui/release-readiness-evidence/booking-1440.png)、[375px 预约详情](../ui/release-readiness-evidence/booking-375.png)：预约事实统一出现一次，供需角色、动作及履约区保持分组；手机端未见横向溢出。
- [320px 技能详情](../ui/release-readiness-evidence/listing-320.png)：主题海报、标题与导航可读，B 表单仍有明显旧蓝色样式和 41px 按钮，未宣布全站视觉一致。
- [375px 网络错误状态](../ui/release-readiness-evidence/network-error-375.png)：真实首次读取故障，保留品牌反馈与重试；实际点击后恢复，不以截图静态文字代替操作验证。

48 张完整本地截图与画廊位于上述工件目录。几何与交互检查通过不等于用户最终视觉验收；本轮保留已认可首页、素材、字体和圆环设计，没有重新设计页面。

## B 控件收尾的具体交接

本轮保留“不改 B/C 业务模块”的边界。以下是由 B 在自身分支实施的最小范围，不需要等待 A 新建组件库：

| 位置                                | 当前可核实问题                                     | 最小接入与必须保留的行为                                                                                           |
| ----------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `BookingRequest.tsx`、`booking.css` | 提交按钮高 41px，蓝色样式与既有品牌不一致          | 采用已有 `creative-action` 的标签/独立圆标结构及至少 44px 高度；原按钮中文名称、禁用和提交动作不变                 |
| `BookingActions.tsx`、`booking.css` | 接受/拒绝/取消仍用旧按钮；危险动作需要清楚区分     | 主/次/危险动作沿现有 [控件规范](../ui/CREATIVE_COMPONENTS.md)，不把所有动作都做成橙色；权限矩阵、只成功回调保持    |
| 两个组件的读取错误分支              | 有错误文字，缺少原位恢复入口                       | 网络读取失败复用 `CreativeFeedback` 与版本触发重读；提交错误保留原输入/状态；不要对禁止/不存在的结果假装可恢复成功 |
| 预约时间及表单错误                  | error 未通过 aria-invalid/describedby 关联具体字段 | 保留原生 datetime-local、未来时间转换与 API 校验；给错误字段可读提示、焦点或摘要；不改契约、不增加改期 API         |

验收应实际覆盖 1440/1280/768/375/320、Tab/Enter、触屏仿真、减少动态、等待/禁用、网络失败后输入保留与重试、身份切换、冲突和成功同步；原全部测试通过。不要只修改 CSS 后宣布读取重试也已完成，也不通过公共样式中的 B 私有选择器绕过成员归属。

## 可集成与仍需确认的事项

代码组合没有发现新的核心闭环阻断；独立 CI 和本轮组合支持有限修复进入正常审查，但不等于用户授权已经合并。#10/#16 由相关成员完成正式 review，#15 修正当前分工文字；B 控件由 B 提交。A 完成交付材料、公共规范与审查证据，不代写成员本人反思。

用户批准正式集成后，按实际最终 SHA 完整回归；用户决定部署，再对新生产 SHA 复验 deployment/journeys。旧生产 PASS、候选本地通过和待审 PR 的状态必须继续分开。
