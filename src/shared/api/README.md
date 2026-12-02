# Shared API / MSW 预留目录

由成员 B 在 Codex 审查公共契约后实现：统一异步 `SkillSwapApi` 与 MSW handler、内存数据仓库、身份模拟和统一错误。

- 所有模块只通过统一 API 操作业务数据，不能在页面中直接改 `localStorage`。
- 必须明确生产部署中 Mock 数据的作用域和重置条件，不得声称已提供真实跨设备数据库。
- **本初始仓库尚无业务 API 实现**，不要误把 `seed.ts` 当作真实数据服务。
