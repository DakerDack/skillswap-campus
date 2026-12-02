# 本次 Skills 检查与选择

检查范围为本机个人/.system Skills 及插件缓存。安装前共扫描个人/.system 下 60 个、插件缓存下 57 个 `SKILL.md`，同时比对目录名及 frontmatter；下列四个优先项当时均未安装。已有 `frontend-patterns`、`tdd-workflow`、`ui-demo` 提供相关能力，未重复安装它们。

## 实际安装

使用本机官方 `skill-installer/scripts/install-skill-from-github.py`，指定固定提交和目标目录，拒绝覆盖同名 Skill。安装前检查目录内容：React 技能 76 个 Markdown/JSON 文件，验证技能 1 个文档；无执行脚本、可执行文件或符号链接。没有新增项目 npm 依赖或复杂工作流。

| Skill                            | 来源与固定版本                                                                                                                                                                                                     | 本机路径                                                      |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| `vercel-react-best-practices`    | [Vercel 官方 React 规则](https://github.com/vercel-labs/agent-skills/tree/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/react-best-practices)，`5a37a6329fbad3666c3207392a6a7c0110e92efb`，MIT                   | `C:\Users\DAKER\.codex\skills\vercel-react-best-practices`    |
| `verification-before-completion` | [obra/superpowers 原仓库](https://github.com/obra/superpowers/tree/22f0b463e7a5e579904dd6211a520321035526f7/skills/verification-before-completion)，`22f0b463e7a5e579904dd6211a520321035526f7`，第三方独立验证文档 | `C:\Users\DAKER\.codex\skills\verification-before-completion` |

本轮已读取两份 SKILL.md，并核验安装目录、文件数量和技能名；下一轮宿主可自动发现。这是当前用户的个人工具配置，不会随 Git clone 自动安装到其他成员机器，不作为运行项目的必要条件。

## 本项目采用的规则

- React：独立请求并行，避免不必要的 Effect 和简单表达式 memo，依赖旧状态时用函数式更新，保持状态和导入边界明确。只采用适合 React + Vite 的条目，不为 Next.js/服务端规则新增框架。
- 验证：完成、提交或推送前实际执行相应命令，读取输出和退出码；typecheck、lint、格式、单测、浏览器测试、构建分别需要证据。Mock 和公共壳测试不等于完整业务流程验收。
- 用户的最小实现、已有成果保护和自主执行要求优先；技能不会额外增加签字、审批或为了流程而拆分工作。

## 本次未安装

| 优先项           | 已检查来源与决定                                                                                                                                                                                                                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `writing-plans`  | [obra/superpowers](https://github.com/obra/superpowers/tree/22f0b463e7a5e579904dd6211a520321035526f7/skills/writing-plans)。新版要求额外执行子技能和计划审阅；当前已有明确执行顺序及三份独立任务，暂不引入重复流程。                                                                                   |
| `playwright-cli` | [Microsoft 官方](https://github.com/microsoft/playwright/tree/469ba81b64feb6da82d3e4ecbc2d0435c84f98f4/packages/playwright-core/src/tools/skills/playwright-cli)。本次需要的是可复跑的 Playwright 测试，现有 `@playwright/test` 足够；暂不增加交互 CLI 或全局 npm 包。后续确需交互式浏览器操作再评估。 |

实际工程检查结果见 [VALIDATION.md](VALIDATION.md)，不能以安装了技能推导测试已经通过。
