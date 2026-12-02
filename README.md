# SkillSwap Campus

**校园技能互助与预约履约平台** · Web 编程课程期末大作业 · 题目Ⅰ（3 人小组）

> 当前状态：**V0.1 项目初始化（scaffold）**，尚未通过 Codex 的开发前审查，业务功能尚未实现。严禁将占位页或种子数据当作已完成的产品。

## MVP

学生发布可以提供的技能（offer）或希望得到的帮助（need）；其他学生申请预约，作者接受后双方完成互助，由实际需求者确认并评价。无真实支付、无即时聊天、无强制双向交换。

- **流程 A：** 技能提供 → 浏览 → 申请 → 接受 → 完成 → 评价 → 历史。
- **流程 B：** 发布求助 → 回应 → 接受 → 完成 → 评价 → 历史。

## 开发准备

需要 Node.js 20+、npm、Git。首次运行：

```bash
npm install
npm run dev
```

打开终端显示的本地地址。首次运行后还应执行：

```bash
npm run typecheck
npm run lint
npm run format:check
npm run test
npm run build
npx playwright install chromium
npm run test:e2e
```

**注意：本文件包创建环境无法访问 npm registry，因此未安装依赖、没有 `package-lock.json`，以上检查必须在本机安装依赖后由 Codex 实际运行；不能将它们视为已验证通过。** 首次成功安装后请提交 `package-lock.json`，后续使用 `npm ci`。

## 三人独立开发

| 成员 | 业务模块 | 目录 | 跨模块工作 |
| --- | --- | --- | --- |
| A | 技能供需发布/探索 | `src/features/listings/` | UI 规范、公共组件 |
| B | 匹配和预约 | `src/features/booking/` | 统一 API、MSW 模拟数据 |
| C | 履约与评价 | `src/features/fulfillment/` | 单测/E2E 设施、持续集成与部署 |

`main` 保持稳定，`develop` 进行日常集成，成员分支为 `feature/listings`、`feature/booking`、`feature/fulfillment`。更改共享数据契约前在群内说明并同步 `CONTRACT.md`，**不需要签名或书面审批**。

## 资料与指导

- `docs/reference/`：课程 PPT、V1.1 精简方案（唯一有效的产品方案；V1.0 已废弃）。
- `CONTRACT.md`：公共数据、状态、路由和 API 约束（当前草案，待 Codex 审查）。
- `AGENTS.md`：Codex 项目级指令。
- `docs/tasks/`：A/B/C 独立开发任务。
- `docs/CODEX_START.md`：审查与后续执行顺序。

## Git 远程仓库

本压缩包内包含已经初始化的**本地 Git 仓库**和初始提交，远程仓库需要在 GitHub/Gitee 创建一个**空仓库**（名称建议 `skillswap-campus`，不勾选初始化 README）。然后在项目目录执行：

```bash
git remote add origin https://gitee.com/<用户名>/skillswap-campus.git
# 或 GitHub: git remote add origin https://github.com/<用户名>/skillswap-campus.git
git push -u origin main
git push -u origin develop
```

上面两条 remote 命令只能选一条。不要把旧的 WebTodoW7/W13 项目当作此项目基础，也不要覆盖旧仓库。
