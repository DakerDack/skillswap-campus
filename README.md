# SkillSwap Campus

校园技能互助与预约履约平台 · Web 编程课程期末大作业 · 题目Ⅰ · 三人小组。

当前处于**交付收尾阶段**。截至 2026-12-07，A 的技能供需与 Creative 公共视觉、B 的预约、C 的履约评价与历史均已合入 develop（`3b5ef6c`）。[发布 PR #11](https://github.com/DakerDack/skillswap-campus/pull/11) 已将该版本保留历史合入 main（`271cb0c`），两分支代码内容一致；[main CI](https://github.com/DakerDack/skillswap-campus/actions/runs/47747931437) 的类型、Lint、格式、构建、89 项单元测试和 97 项浏览器测试通过。

公开部署与线上验收仍待提供可核验 URL；[PR #10](https://github.com/DakerDack/skillswap-campus/pull/10) 的预约详情事实去重仍为独立草稿。当前任务见 [交付准备](docs/INTEGRATION_READINESS.md)，A 的贡献与协作证据见 [证据索引](docs/development/A-contribution-evidence.md)；[公共基线验证](docs/VALIDATION.md) 保留为早期历史记录。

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

开发和生产预览**均默认启用 MSW**。数据只存在当前标签页内存，同页切换身份共享，刷新恢复种子，不同标签页/设备不共享。不是真实登录或数据库。静态部署需要 HTTPS，并为 BrowserRouter 设置非静态页面回退 index.html；实际注册的 `/skillswapMockServiceWorker.js` 必须直接返回仓库中的 JavaScript 文件，不能被回退为 HTML。原始 `/mockServiceWorker.js` 保留作上游对照，更新 MSW 时按 CONTRACT 维护稳定副本并运行 Worker 回归。最终在线部署与真实 UI 流程验收由业务集成后完成，不能用本地 preview 代替。

### 上线验收

检出用于部署的提交，将站点根地址写入 `SKILLSWAP_RELEASE_URL`。以下以 PowerShell 为例。

```powershell
$env:SKILLSWAP_RELEASE_URL = 'https://your-release.example'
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
| C    | feature/fulfillment | src/features/fulfillment/** | 测试/CI 维护、最终部署与在线验证             |

main 是验证过的稳定基线，develop 用于集成。三个 feature 分支从统一 develop 基线开始。公共基础已直接完成，A/C 无需等 B 写 API，A/B 无需等 C 搭测试。不要为了登记路由修改同一个 App.tsx；公共壳已通过插槽组合各模块入口。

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

正式集成版本的 [完整流程脚本](e2e/smoke.spec.ts) 已通过真实页面分别执行 offer、need 的发布、申请、接受、需求者确认完成、评价与历史回看，并验证时段冲突后保持原状态。97 项浏览器测试包含这两条流程，不再因 C 占位跳过；这仍不能代替公开站点的线上验收。

## 审查与证据

- [开发前审查与执行计划](docs/PREPARATION_REVIEW.md)
- [公共契约](CONTRACT.md)
- [实际验证记录](docs/VALIDATION.md)
- [Skills 检查与来源](docs/SKILLS.md)
- [后续执行顺序](docs/CODEX_START.md)
- [当前集成审查、成员收尾任务与交付条件](docs/INTEGRATION_READINESS.md)
- [A 的实际贡献、协作案例与本轮验证](docs/development/A-contribution-evidence.md)
- [GitHub 仓库与协作](docs/REMOTE_REPO.md)

课程最终还需在线 URL、八章小组文档、个人报告、真实 ACU/关键 ADR 与答辩；这些不能由公共基线测试通过替代，也不虚构成员贡献。
