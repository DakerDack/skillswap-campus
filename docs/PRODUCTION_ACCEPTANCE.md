# SkillSwap Campus / 生产环境上线验收

2026-12-07（Asia/Shanghai）。**结论：PASS，满足 V1.1 的正式线上演示要求；有三项非阻断问题。** 本结论针对下述生产提交和 Chrome 的实际执行范围，不代表所有浏览器或物理手机均已验证，也不代替课程文档与个人报告验收。

## 1. 线上状态与版本一致性：PASS

- 生产地址：[skillswap-campus-d8x.pages.dev](https://skillswap-campus-d8x.pages.dev)。
- 实际部署提交：`45ca9813bfd68da22434be03ceb4d391091e5578`，与验收结束时 GitHub 最新 main 相同。
- Cloudflare 在该提交的 GitHub check-run `146423645591` 中记录部署成功及独立地址 `https://44929f30.skillswap-campus-d8x.pages.dev`。保留 [提供方原始检查](ui/production-acceptance-evidence/provider-checks.json)。
- 生产根 HTML 与该独立部署相同；生产站的 11 个 HTML/JS/CSS、图片、字体及两个 Worker 文件与 main 构建逐一 SHA-256 相同，均为 200。见 [版本与哈希](ui/production-acceptance-evidence/version-check.json)。这不是仅凭页面外观推断版本。
- `/skillswapMockServiceWorker.js` 为 `application/javascript`，11098 字节，SHA-256 为 `33fb5595053e1f7f6c773feed1b4bafbd26d930c8c3fe50703f820049363053d`。浏览器 controller 与根 scope 正确，API 响应来自 Worker。

## 2. 构建与质量检查：PASS

先在独立分支检出 main `45ca981`，使用已有锁定依赖运行 `npm run check`。类型、ESLint、Prettier、7 文件 89 项单元及构建全部退出 0，见 [main 检查日志](ui/production-acceptance-evidence/check.txt)。API/Mock 语句覆盖率 98.33%、分支 98.29%，不代表整套 UI 覆盖率。

主 JS 554.58 kB，保留既有大于 500 kB 的 Vite 提示；构建成功，没有为验收改变阈值、拆包或升级依赖。

## 3. 线上自动化：PASS

本机使用已安装 Chrome `158.0.8127.108`、零重试；临时配置只复用项目原配置与原用例，设置实际生产根地址、Chrome channel、两个 worker、证据输出目录及本机网络代理。没有删、跳过或放宽原断言与超时。全量生产配置关闭本地 webServer，避免把本地预览当成线上。

| 检查                                             | 实际结果          | 日志                                                              |
| ------------------------------------------------ | ----------------- | ----------------------------------------------------------------- |
| 原 online 配置的 deployment 项目                 | 1 passed，7.5s    | [部署前置](ui/production-acceptance-evidence/deployment.txt)      |
| 原 journeys 及 deployment 依赖，桌面             | 16 passed，43.3s  | [桌面线上闭环](ui/production-acceptance-evidence/journeys.txt)    |
| 原全量 97 项用例改为访问生产站                   | 97 passed，101.5s | [全量线上回归](ui/production-acceptance-evidence/full-online.txt) |
| 原 journeys 及 deployment 依赖，375×812 触屏仿真 | 16 passed，41.9s  | [手机线上闭环](ui/production-acceptance-evidence/mobile.txt)      |

以上各次均为 0 failed、0 skipped、0 flaky。不同运行有重叠用例，不相加宣称独立覆盖数量。机器可读结果见 [汇总](ui/production-acceptance-evidence/results.json)。

本轮实际线上命令如下；三个机器专用配置保存在本机 `node_modules/.cache/`，不是新增测试框架或团队配置。`production-online.config.mjs` 完整继承 `playwright.online.config.ts` 的两个项目与依赖；mobile 仅增加触屏和视口；full 完整继承原普通配置的测试集合并移除本地服务器。

```powershell
$env:SKILLSWAP_RELEASE_URL = 'https://skillswap-campus-d8x.pages.dev'
npx playwright test --config node_modules/.cache/production-online.config.mjs --project deployment --reporter=line,json
npx playwright test --config node_modules/.cache/production-online.config.mjs --project journeys --trace on --reporter=line,json
npx playwright test --config node_modules/.cache/production-full.config.mjs --reporter=line,json
npx playwright test --config node_modules/.cache/production-mobile.config.mjs --project journeys --trace on --reporter=line,json
```

已安装项目所需 Chromium 的环境，可直接使用 [部署说明](DEPLOY.md) 中的原始 `playwright.online.config.ts` 命令。原本地/CI 配置、测试和浏览器安装要求保持不变。

## 4. 两条真实业务流程：PASS

| 流程  | 真实线上操作与最终断言                                                                                   | 结果                 |
| ----- | -------------------------------------------------------------------------------------------------------- | -------------------- |
| Offer | 甲发布提供 → 乙探索并申请 → 甲接受 → 实际需求者乙确认完成并评 5 分 → 个人历史查看评价 → 再进入详情仍可见 | 桌面与 375px 均 PASS |
| Need  | 乙发布求助 → 甲探索并申请提供帮助 → 乙接受 → 实际需求者乙完成并评价 → 历史与详情回看                     | 桌面与 375px 均 PASS |

都是通过真实页面、现有 API 和线上 MSW 执行；没有用直接改内部 store 代替操作。身份切换、不能申请自己帖子、角色完成权限、重复/非法评价、终态、读取/提交网络失败、输入保留、冲突拒绝、成功后状态同步、下架与刷新重置等原有断言在完整线上套件通过。

## 5. 真实页面、素材与交互：PASS

- 1440、1280、768、375、320px，首页、探索、发布、帖子详情、预约列表、预约详情、个人页共 35 组检查。所有页面 200、无横向溢出、无坏图，本地 Anton 成功加载，全部导航入口可见。
- 共 42 个页面/交互场景、48 张生产截图；翻转正反面、键盘/触屏、减少动态、真实评价成功及受控一次网络失败后的重试均有记录。手机测试为 Chrome 触屏仿真。
- 35 组页面与交互中无 pageerror、无 console error；记录的 133 个 API 响应全部来自 Service Worker，拦截监测未发现试图进入真实网络的 API 请求。普通页面检查与主动注入故障分开解释。
- 一次 320px 纹理请求记录 `net::ERR_ABORTED`，未隐藏。单独等待网络完成复查六个页面均 200、纹理 2199228 字节，未再出现请求失败，见 [网络复核](ui/production-acceptance-evidence/network-diagnostic.json)；该纹理的生产 SHA 也与 main 相同，不是持续的 404 或文件损坏。

关键实拍：[桌面首页](ui/production-acceptance-evidence/home-1440.png)、[手机探索](ui/production-acceptance-evidence/explore-375.png)、[真实翻转背面](ui/production-acceptance-evidence/card-back-375.png)、[手机评价成功](ui/production-acceptance-evidence/review-success-375.png)。完整截图、trace、JSON 和命令原始输出保存在本机 `artifacts/creative-edition/production-acceptance-2026-12-07/`；该目录按既有规则忽略，不把所有历史生成物提交到仓库。

## 6. 问题、根因与候选修复

| 编号 | 状态 / 严重程度   | 实际问题与根因                                                                                          | 处理与验证                                                                                                  |
| ---- | ----------------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| F1   | FAIL / P2，非阻断 | 首页仍写“预约和履约页面仍在开发”。公共首页的早期静态进度文字未随业务集成更新，不是线上缺少预约/履约实现 | 独立分支只改为准确的完整体验与刷新重置说明；本地验证通过。生产站尚未更新，不能把候选修复当成已上线          |
| F2   | FAIL / P2，非阻断 | B 的申请/取消按钮实际高 41px，低于项目 44px 规范；旧蓝色外观及预约详情重复事实仍在被测版本              | 375px 完整流程可操作。保持 B/C 归属，不代改；现有 PR #10 已改 base 为 develop，仍为草稿，尚未进入该生产提交 |
| F3   | FAIL / P3，非阻断 | docs/DEPLOY.md 只描述 Vercel，与真实 Cloudflare 部署不一致                                              | 补当前平台、用户负责部署及原有线上验收命令；保留 Vercel 作为参考，未改托管配置                              |

未发现阻断两条闭环的 P0/P1 问题。本轮必验项没有 BLOCKED；未覆盖的物理手机、Safari/Firefox 不宣称通过。

最初 Python 默认 urllib 客户端得到 Cloudflare `403 / error code: 1010`，Chrome 与 Playwright 请求却正常。Cloudflare [官方 1010 说明](https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-1xxx-errors/error-1010/)明确列出 Pages 对默认非浏览器客户端签名的限制；同一 Python 请求使用真实用途的 `SkillSwap-Acceptance/1.0` User-Agent 后得到 200。根因是客户端签名限制，没有关闭安全设置或绕过认证，也没有将该工具结果当作站点故障。

截图辅助脚本首次把不完整的首页文字作为精确标题，因找不到该标题失败；改为页面实际完整标题后完成采集。候选截图首次遇到原测试已经关闭本地预览，之后专门启动并关闭临时预览完成验证。它们属于验收工具适配问题，不计入生产套件通过数，也不冒充产品缺陷。

## 7. 候选修复的验证与发布边界

分支：`codex/production-acceptance-2026-12-07`，基于 main `45ca981`。运行时代码只改首页一段说明，不改变构图、样式、API、权限、状态或 B/C 模块，原测试和原配置保持不变。

- 修复后 `npm run check` 退出 0，89 项单元、类型、Lint、格式、构建通过：[修复检查](ui/production-acceptance-evidence/fix-check.txt)。
- 原 `creative-layout.spec.ts` 与 `smoke.spec.ts` 本地生产预览：17 passed，0 failed/skipped/flaky，12.8s：[回归日志](ui/production-acceptance-evidence/fix-e2e.txt)。
- 实际浏览器确认新文案、旧文案消失并截图：[候选验证](ui/production-acceptance-evidence/fix-preview.json)。这是本地候选，不能作为当前生产截图。

用户自行负责部署。本次没有直接修改 main、合并、触发重新部署或修改 Cloudflare 设置。候选修复尚未上线；当前生产版本的正式演示判断依据仍是前述真实线上结果。

## 8. 课程正式演示结论

**PASS：在 V1.1 约定的同标签页 Mock 演示范围内，可用于正式线上演示。** 可通过 HTTPS 访问，三个模块及两条完整流程已真实验证，关键异常有反馈，深链、刷新和 Worker 工作正常。上述非阻断问题应在收尾中修正，但本次不因此扩大业务范围或重构 B/C。

演示时须准确说明：没有真实登录或数据库；身份切换仅为演示；数据只存在当前标签页内存，刷新恢复种子，不跨标签页、浏览器或设备共享。公开 URL 可用和自动化通过，不等于八章小组文档、每人报告与答辩材料已经完成。
