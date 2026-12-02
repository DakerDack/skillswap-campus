# 公共基线实际验证记录

日期：2026-12-02（Asia/Shanghai）。范围为正式业务开发前的公共基线；不是三个业务模块或课程最终验收。

## 项目审查

已阅读仓库 AGENTS/CONTRACT/README、V1.1 Word 和课程 PPT。课程第8页默认 Mock，V1.1 允许两个虚构账号、同浏览器演示，不要求当前接真实数据库。已处理 API 缺失、身份与角色歧义、时间/状态边界、预置订单不足和公共路由编辑冲突，详见 [审查记录](PREPARATION_REVIEW.md)。独立代码审查还发现 B 接受后 C 父详情可能陈旧，已确定 render-slot + onChanged 刷新接缝；当前仍为占位组件，正式业务实现须落实回调。

## Skills 检查

实际安装 vercel-react-best-practices 与 verification-before-completion，使用固定可信源版本、无重复安装；writing-plans 和 playwright-cli 已评估但不增加。准确来源、路径、适用范围和宿主发现说明见 [Skills 记录](SKILLS.md)。

## 环境与安装

- Windows，本地 Node v24.13.0、npm 11.6.2。
- 实际执行 npm install 生成锁文件，随后 npm ci 验证干净重装成功。
- 锁定实装：React/ReactDOM18.3.1、ReactRouter7.18.7、TypeScript5.9.3、Vite6.4.6、Vitest/coverage5.1.2、MSW2.15.0、Playwright1.65.2。
- 初次安装 audit 发现9项（含2 critical、1 high），按元数据核验兼容后仅升级 Router/Vitest 修复版本，未使用 audit fix --force。冻结后根代理再次 npm audit --json：total=0，exit0。
- MSW worker 由本项目安装版本生成，public/mockServiceWorker.js 被提交并从格式化范围排除。

## 类型、静态、测试与构建

根代理实际执行 npm run check，以下各步骤均 exit0；日志摘要如下。未用 lint 替代类型检查，也未用构建替代测试。

| 步骤     | 实际命令              | 结果                                                |
| -------- | --------------------- | --------------------------------------------------- |
| 类型     | npm run typecheck     | tsc -b --pretty false 通过，包含src/tests/e2e及配置 |
| ESLint   | npm run lint          | 0错误                                               |
| Prettier | npm run format:check  | All matched files use Prettier code style           |
| 测试     | npm run test:coverage | 2个文件，46/46测试通过，含43个HTTP/API测试          |
| 生产构建 | npm run build         | Vite6.4.6构建通过，287模块                          |
| 依赖审计 | npm audit --json      | 0个已知漏洞                                         |

共享 API/Mock 的覆盖率：语句98.33%、分支98.29%、函数98.48%、行98.97%。仅统计公共API/Mock逻辑，排除种子、启动适配器和未实现UI；不代表整个产品覆盖率。

测试先写并出现模块缺失的失败，再实现到43个API测试通过。整合时发现 TypeScript 对错误信封闭包窄化失败，修为局部const后 typecheck 通过。测试覆盖12方法、非法JSON/字段、冒认身份、真实日期/时区、UTC去重、并发重复、60分钟半开区间、终态/权限、need需求者、评价、独立仓库/重置、网络/坏信封。

原始课程Word/PPT/提示词未改动；其余必要公共文件按既有Prettier规范格式化。新增.gitattributes保证跨Windows/Linux换行一致。node_modules/dist/coverage/tsbuildinfo/环境密钥均忽略；package-lock与worker须提交。

非阻塞构建提示：含生产演示MSW的主chunk约504.56kB，超过Vite默认500kB警告线；构建exit0。当前不为这条提示增加分包配置或额外优化流程，后续可在真实页面完成后评估。

## 浏览器与生产预览

Playwright配置会先构建再启动preview，不复用旧服务。根代理实际执行：

```bash
npm run test:e2e -- --config node_modules/.cache/skillswap-playwright.config.mjs
```

结果为 **10 passed、2 skipped、0 failed，exit0（13.9秒）**。使用本机已安装 Chrome158 的标准 channel=chrome，临时配置使用4187端口、2 workers并继承同一基线断言，不提交此机器专用配置。验证首页/导航、共享身份切换、深层路由直达与刷新、404、A/B/C组合接缝、生产MSW写入、站内导航保留数据及刷新恢复种子。

临时配置最初错误合并了默认Chromium项目与WebServer，出现重复服务/缺少浏览器错误；改为单一配置对象、明确仅运行已安装Chrome后，上述完整运行通过。没有将失败隐藏为通过。

匹配锁定Playwright的Chromium安装尝试包含 `npx playwright install chromium` 及更小的 `npx playwright install chromium --only-shell`；完整包为减少下载主动停止，无头包随后遇到C盘临时写入ENOSPC，未将本地下载标记成功。已停止安装；仅核验/清理本轮可确认的下载残留，不清理其他磁盘文件。开发者可在空间充足的位置安装所需浏览器；本机可继续使用上述已验证Chrome临时配置。默认Chromium由GitHub CI以 `npx playwright install --with-deps --only-shell chromium` 和 `npm run test:e2e` 验证，远程运行结果由交付回复或Actions记录确认。

两个skip严格对应尚未实现的完整业务UI流程A/B，必须等三模块实现后用真实交互验证。公共浏览器检查和HTTP规则测试不是最终产品验收。

## 三人任务与分支

[A技能供需](tasks/A-listings.md)、[B匹配预约](tasks/B-booking.md)、[C履约评价](tasks/C-fulfillment.md)已分别定义归属、接口、数据、跨模块职责和验收。公共API/Mock/路由/检查/CI基础本次直接完成，不留给某一人作为其他人的开工前置。

本次验证代码将在develop提交，通过后将main及三个尚无独立业务提交的feature分支快进到同一公共提交。推送后的SHA和远程结果以实际Git核验及交付回复为准，不提前标记已推送。

## 剩余工作

三个业务UI及其模块测试、两条完整UI流程与异常浏览器路径、最终公开部署/线上验证、课程八章文档/真实ACU与ADR/个人报告/答辩仍未完成，属于随后正式开发和交付。Mock为当前标签页内存，刷新恢复种子，不提供真实认证和跨设备数据库。

本地公共工程与可用浏览器验证没有剩余开工阻塞。五分支取得本文件所在的统一公共提交、完成远程核验后，**可以开始三人并行开发**；最终产品功能与在线部署仍按上述剩余工作分别验收。
