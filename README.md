# SkillSwap Campus

校园技能互助与预约履约平台 · Web 编程课程期末大作业 · 题目Ⅰ · 三人小组。

**在线演示：[SkillSwap Campus · Cloudflare Pages](https://skillswap-campus-d8x.pages.dev)。** 用户已确认该站点为正式部署，后续部署由用户本人负责。

当前优先完成**既有设计规范的工程收尾**。核查时 main 为 `e1d9a3c8eed9f6ee9e7751c1d37de2d4c185c84c`，develop 为 `2c3e3cc`；A/B/C 核心模块、#12/#17/#21 及 #22 发布均已集成。Cloudflare 正式主域的 12 项产物与该 main 构建一致，新版桌面/375px deployment/journeys 各 16 项通过；main CI 及本机原完整回归为 89 单元、102 浏览器通过，见 [本轮生产记录](docs/PRODUCTION_ACCEPTANCE_2026-12-08.md)。

[PR #21 复核](docs/reviews/BOOKING_PR21_REVIEW_2026-12-08.md)确认响应区读取恢复已完成，但发现品牌采用与持久回归缺口。经用户授权，A 在现有草稿 [PR #23](https://github.com/DakerDack/skillswap-campus/pull/23) 直接补齐预约区已有圆环控件、CreativeFeedback 和 5 项回归；本机 89 单元、107 浏览器通过，见 [修正证据](docs/development/A-booking-creative-fix-2026-12-08.md)。这是尚未合入、尚未部署的候选修正，不能将其结果写成 main 或线上已更新。当前任务见 [工程收尾](docs/INTEGRATION_READINESS.md)。

上一版 `1529acf` 的完整线上 102 项通过与代理首轮 101/102、纹理请求取消记录按原版本保留，不冒充新版全量线上已重跑。[12 月 7 日验收](docs/PRODUCTION_ACCEPTANCE.md)和 [公共基线验证](docs/VALIDATION.md)均为历史证据；A 贡献见 [索引](docs/development/A-contribution-evidence.md)。定稿、反思及演练继续后置。

## 产品范围

- 流程 A：甲发布 offer → 乙申请 → 甲接受 → 乙完成并评价 → 历史。
- 流程 B：乙发布 need → 甲回应 → 乙接受 → 乙完成并评价 → 历史。
- 不做真实支付、聊天、强制双向交换、仲裁或复杂审批。唯一产品方案为 docs/reference 中 V1.1；原始课程文件与设计文档保持不变。

## 安装与运行

推荐 Node.js 24 LTS（也支持 22.12+；精确范围见 package.json）、npm、Git。

```bash
npm ci
npm run dev
```

按终端地址访问。首次安装浏览器后运行检查：

```bash
npx playwright install chromium
npm run check
npm run test:coverage
npm run test:e2e
```

Playwright 自动构建并启动生产预览，不复用已有服务。开发功能前先读 [CONTRACT.md](CONTRACT.md)。生成的依赖、dist、覆盖率和浏览器报告均不提交；package-lock.json 提交并用 npm ci 安装。

```bash
npm run build
npm run preview -- --host 127.0.0.1
```

开发、生产预览及当前线上站点**均启用 MSW**。数据只存在当前标签页内存，同页切换身份共享，刷新恢复种子，不同标签页/设备不共享。不是真实登录或数据库。静态部署需要 HTTPS，并为 BrowserRouter 设置非静态页面回退 index.html；实际注册的 `/skillswapMockServiceWorker.js` 必须直接返回仓库中的 JavaScript 文件，不能被回退为 HTML。原始 `/mockServiceWorker.js` 保留作上游对照，更新 MSW 时按 CONTRACT 维护稳定副本并运行 Worker 回归。当前 Cloudflare 版本已实际验收，后续发布仍须对新的部署 SHA 复验，不能用旧结果或本地 preview 代替。

### 上线验收

检出待验收部署对应的提交，将站点根地址写入 `SKILLSWAP_RELEASE_URL`。现有站点的命令如下；部署说明与发布边界见 [DEPLOY.md](docs/DEPLOY.md)。

```powershell
$env:SKILLSWAP_RELEASE_URL = 'https://skillswap-campus-d8x.pages.dev'
npm run test:e2e -- --config playwright.online.config.ts --project deployment
npm run test:e2e -- --config playwright.online.config.ts --project journeys
```

`deployment` 只读检查直接进入和刷新预约深链、稳定 Worker 的响应类型与内容，以及浏览器是否由该 Worker 返回种子数据。`journeys` 通过这些检查后，用同一站点实际跑完两条业务流程、身份切换和刷新重置。验收时浏览器会阻断并报告绕过 Mock 的同源 `/api` 请求。在部署记录中保存提交 SHA、地址和结果。

Creative 展示字体 Anton 随项目本地提供，正文使用系统字体；公共样式不再请求 Google Fonts。字体及素材来源见 [素材说明](public/creative/ASSET_SOURCES.md)。

## 三人并行开发

| 成员 | 分支                | 文件归属                    | 跨模块工程责任（在已完成公共基础上持续维护） |
| ---- | ------------------- | --------------------------- | -------------------------------------------- |
| A    | feature/skills      | src/features/listings/**    | UI 规范、公共组件与响应式                    |
| B    | feature/matching    | src/features/booking/**     | 共享 API/Mock 契约与错误反馈维护             |
| C    | feature/fulfillment | src/features/fulfillment/** | 测试/CI 维护、集成与线上验证                 |

main 是验证过的稳定可演示版本，develop 用于集成，继续开发前同步当前基线并保留历史。部署由用户本人负责，C 维护验收工具、测试与 CI，A/B 配合验收各自模块。不要为了登记路由修改同一个 App.tsx；公共壳已通过插槽组合各模块入口。

任务、接口、固定种子 ID 与验收条件：

- [A：技能供需](docs/tasks/A-listings.md)
- [B：匹配预约](docs/tasks/B-booking.md)
- [C：履约评价](docs/tasks/C-fulfillment.md)
- [API 与独立模拟数据](src/shared/api/README.md)

使用共享上下文调用 API，处理 loading/empty/error，并在组件卸载或身份切换时忽略旧请求：

```tsx
import { useApi, useSession } from '../../shared/session';

const api = useApi();
const { activeUserId } = useSession();
// 例如事件处理器中：const result = await api.getListing(listingId);
// result.ok 为 false 时显示 result.error.message，禁止假装成功。
```

正式集成版本的 [完整流程脚本](e2e/smoke.spec.ts) 已在公开 Cloudflare 站点通过真实页面分别执行 offer、need 的发布、申请、接受、需求者确认完成、评价与历史回看，并验证时段冲突后保持原状态。[生产验收](docs/PRODUCTION_ACCEPTANCE.md)中，原全量 97 项用例在线通过，桌面及 375px journeys 各 16 项通过，均无失败、跳过或重试；各次有重复用例，不相加宣称独立覆盖数量。

## 审查与证据

- [开发前审查与执行计划](docs/PREPARATION_REVIEW.md)
- [公共契约](CONTRACT.md)
- [12 月 8 日生产验收、最新复验与版本边界](docs/PRODUCTION_ACCEPTANCE_2026-12-08.md)
- [12 月 7 日生产验收（历史）](docs/PRODUCTION_ACCEPTANCE.md)
- [实际验证记录](docs/VALIDATION.md)
- [Skills 检查与来源](docs/SKILLS.md)
- [后续执行顺序](docs/CODEX_START.md)
- [当前集成审查、成员收尾任务与交付条件](docs/INTEGRATION_READINESS.md)
- [A 的实际贡献、协作案例与本轮验证](docs/development/A-contribution-evidence.md)
- [课程交付正文、个人事实稿、技术决策与答辩脚本](docs/delivery/README.md)
- [12 月 7 日的隔离审查与五宽度组合验证（历史）](docs/reviews/RELEASE_REVIEW_2026-12-07.md)
- [A 同步 develop 与评审核对（当时记录）](docs/development/A-develop-sync-2026-12-08.md)
- [B #21 功能、视觉与回归审查](docs/reviews/BOOKING_PR21_REVIEW_2026-12-08.md)
- [GitHub 仓库与协作](docs/REMOTE_REPO.md)

在线 URL 与已发布版本的生产验收已具备。按用户 2026-12-08 的安排，先完成工程收尾、评审和回归，课程材料定稿、个人反思与答辩演练后置；已有事实稿保持原日期，不虚构定稿或演练完成。
