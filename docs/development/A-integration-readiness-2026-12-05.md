# A / 集成准备与公共字体收尾

2026-12-05，用户确认推进当前进度审查后的任务。工作分支 `feature/skills` 从干净状态快进到 develop `e86b2d5`，保留原提交历史。

## 实际开发与判断

- Codex 按 B PR #8 的真实组件、辅助函数、调用方和测试审查预约权限、时间、错误与成功回调，并将基线、结论和分成员验收任务写入 [集成准备](../INTEGRATION_READINESS.md)。B 最新作者页断言与 A 实际权限一致；C 已传真实 reload 回调，未再把旧 issue 正文当成当前实现。
- 审查发现公共 CSS 仍导入远程 DM Sans，而 Creative 页面已经使用本地 Anton 和系统正文。选择移除不必要的外部请求并使默认外观使用系统字体，保持 Creative CSS、素材、构图和品牌字体原样；没有另加字体包或以延长超时解决运行依赖。
- 先新增真实浏览器回归，在旧代码中观察到 Google Fonts 请求，断言失败；再修改公共 CSS 的两处字体声明。相同测试在完整回归中通过，包含字体服务不可用、品牌字体、窄屏深层刷新、身份切换和真实 API。
- 修正 README/CODEX_START 的“全部模块占位”过时描述及实际 Worker 部署路径，明确分支实现、隔离验证、正式集成与上线是不同状态。未将待办写成已完成，也未编造 B/C 的个人报告或判断。

这是实际 AI 辅助审查、实现和验证记录；用户的授权是推进工作，字体取舍和实现由 Codex 提出并验证，不伪装为用户逐行手写或已完成个人答辩。

## 实际命令与结果

| 检查                                                        | 结果与适用范围                                                                                                                                                                                                     |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 字体用例在旧代码运行                                        | 退出 1，实际捕获外部 Google Fonts CSS 请求；见 [红灯日志](../ui/integration-readiness-evidence/fonts-red.txt)                                                                                                      |
| A 分支 `npm run check`                                      | 退出 0：typecheck、Lint、Prettier、60 项单元、API/Mock 语句覆盖率 98.33%、生产构建；见 [日志](../ui/integration-readiness-evidence/check.txt)                                                                      |
| A 分支全量 Playwright                                       | 退出 0：78 passed、2 original skipped，34.0s。新字体回归通过；两个 skip 仍是正式基线 B/C 占位的完整流程，未计算为通过；见 [日志](../ui/integration-readiness-evidence/e2e.txt)                                     |
| 最新 A + B `5595cd3` + C `c4c2a00` 隔离组合 `npm run check` | 退出 0：原配置/阈值不变，89 项单元及生产构建通过；见 [日志](../ui/integration-readiness-evidence/combination-check.txt)                                                                                            |
| 隔离组合全量 Playwright                                     | 退出 0：97 passed、0 failed、0 skipped，51.7s。两条发布到评价历史闭环、冲突、拒绝/取消状态同步、字体、Worker、响应式及原有翻转/减少动态均通过；见 [日志](../ui/integration-readiness-evidence/combination-e2e.txt) |

浏览器命令分别为 `npx playwright test --config node_modules/.cache/skillswap-playwright.config.mjs` 和 `npx playwright test --config node_modules/.cache/readiness-combination.config.mjs`。临时配置只使用已安装 Chrome、两个 worker、独立生产预览端口、0 retries 和原始断言；没有改仓库的 Playwright 配置、提高超时或放宽测试。隔离副本先在普通路径执行完整检查，结束后移入工具缓存，避免生成文件污染正式根目录扫描。

隔离组合不是 Git 合并或正式部署。A 构建约 536.30 kB、组合约 553.23 kB 主 JS，仍有原有 500 kB chunk 提示，未隐藏或调整提示阈值。覆盖率范围仅为原配置的 API/Mock，不代表全应用覆盖率。

## 范围与后续

[范围核对](../ui/integration-readiness-evidence/source-check.json) 记录 B/C 17 个源文件逐字核对、测试原样复制，以及正式 features、shared、App、Creative、素材、依赖、配置和原有 E2E 不变。实际运行时代码只改公共 CSS，新增一项字体回归；B/C 源码和共享业务契约没有修改。

B PR #8 的功能审查结论和后续展示事项已可供正常合并审查；C PR #6 仍为草稿。公共收尾通过不代表 B/C 内部视觉已验收，不自行把其草稿标为 ready，也不提前发布 main。部署、线上验收、成员视觉收尾及课程最终材料仍按集成准备任务推进。
