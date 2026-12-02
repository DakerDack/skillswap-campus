# Codex / 接下来从这里继续

**当前仅初始化项目和本地 Git，尚未进行开发前审查，尚未实现业务。**

1. 阅读 `docs/reference/Web编程期末大作业说明.pptx`、`docs/reference/SkillSwap_Campus_精简版总体方案_V1.1.docx`、`AGENTS.md`、`CONTRACT.md`。
2. 审查题目Ⅰ合规、两条闭环、offer/need 的实际需求者判定、状态机与权限、预约冲突和 Mock API 上线行为。
3. **只输出阻塞 / 非阻塞两类问题。** 阻塞先最小修复，非阻塞不得拖延开工。
4. 补齐 `SkillSwapApi` 的所有参数签名、返回类型、时间表示、持久化策略、MSW 处理器和虚构数据；更新并冻结 `CONTRACT.md`。
5. 启动 `npm install`，生成并提交 `package-lock.json`，实际执行 typecheck / lint / format:check / test / build / test:e2e，如失败则修复。
6. 以 `develop` 为集成分支，为 A/B/C 准备各自可独立启动的 feature 分支，三个模块按 `docs/tasks` 并行完成。
7. 业务完成后才取消流程 A/B E2E 的 skip。不要用骨架测试冒充真实业务验收。

不要修改此前 WebTodoW7/W13 的代码、Git 历史或远程仓库。
