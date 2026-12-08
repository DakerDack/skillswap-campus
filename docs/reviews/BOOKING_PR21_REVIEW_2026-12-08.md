# B PR #21 / 合并后工程复核

日期：2026-12-08。本报告由 A/Codex 根据代码、既有规范和实际浏览器检查整理，没有发送 GitHub 评审/协作消息，也不代替其他成员正式批准。本轮只写审查与工程状态，不修改 B/C 实现。

## 精确范围与结论

- [PR #21](https://github.com/DakerDack/skillswap-campus/pull/21) 的 head 为 `b3cfa35934b47be08710ef66b20d99779263b6c4`，base 为 develop `be36eef`；仅修改 BookingActions、BookingRequest 和 booking.css，未增加测试或更改契约。
- 开始审查时，仓库侧已将它合入 develop `2c3e3ccddd73d714c1814266a60315d942ebd4b9`，又通过 #22 发布到 main `e1d9a3c8eed9f6ee9e7751c1d37de2d4c185c84c`。本轮检出该精确 main；其运行时、测试、资源和依赖树与 PR head 一致。
- **功能结论：已检查范围通过，新增响应区读取恢复可以保留。视觉结论：尚未采用已确认的 Creative 控件规范，不能把“品牌统一”记为完成。** 未发现阻断两条业务闭环的确定 P0/P1。
- [main CI](https://github.com/DakerDack/skillswap-campus/commit/e1d9a3c8eed9f6ee9e7751c1d37de2d4c185c84c/checks) 成功；[实际摘录](../ui/booking-pr21-evidence/main-ci-excerpt.txt)为 89 单元、102 浏览器。A 本机也实际执行原完整工程检查和 102 项浏览器回归，通过，不仅引用作者自报。

## 需要收尾的发现

### P2 / 既有设计要求未落实

位置：[booking.css 主按钮](https://github.com/DakerDack/skillswap-campus/blob/b3cfa35934b47be08710ef66b20d99779263b6c4/src/features/booking/booking.css#L95)、[BookingActions 反馈](https://github.com/DakerDack/skillswap-campus/blob/b3cfa35934b47be08710ef66b20d99779263b6c4/src/features/booking/BookingActions.tsx#L100)、[BookingRequest 反馈](https://github.com/DakerDack/skillswap-campus/blob/b3cfa35934b47be08710ef66b20d99779263b6c4/src/features/booking/BookingRequest.tsx#L105)。

实际截图和 computed style 仍为蓝色 `rgb(53,111,209)`、10px 圆角；申请主按钮实测高 45px，无圆形动作标记。反馈采用默认 `Feedback` 的蓝/红边框样式。已认可的 [Creative 规范](../ui/CREATIVE_COMPONENTS.md)要求橙黑纸色、主动作最小 52px 和独立圆形动作标记，反馈使用可独立采用的 `CreativeFeedback`。已测 44px 基本触控要求通过，不代表 52px 主动作和视觉要求也通过。

| 当前 B 主按钮实拍                                           | 已有品牌主动作实拍                                                  |
| ----------------------------------------------------------- | ------------------------------------------------------------------- |
| ![当前 B](../ui/booking-pr21-evidence/B-primary-detail.png) | ![现有品牌](../ui/booking-pr21-evidence/approved-brand-primary.png) |

最小修正由 B 在所属模块进行：采用已有 `creative-action`/label/icon、次/危险动作结构及 `CreativeFeedback`，保留原按钮名称、禁用、权限、API、错误文字和成功回调。`CreativeFeedback` 本身复用原 Feedback 和 ARIA，不需要另造 live 区域或组件库；不通过 A 全局 CSS 的 B 私有选择器覆盖来绕过归属。输入保留原生控件，只按既有变量和模块布局接入，不增加时间规则或业务字段。

### P2 / 新恢复路径缺少持久回归

PR 的三个变更文件均为实现/样式，`git diff be36eef b3cfa359 -- e2e` 为空；原 102 项套件没有新增响应区读取重试的回归。作者的绿色套件不能单独证明该新路径受 CI 保护。

A 已用独立浏览器脚本实际核对恢复、权限与迟到响应，但脚本是本次审查证据，尚不是仓库自动运行的用例。B 最少补三类有意义的 `e2e/booking.spec.ts` 场景：NETWORK_ERROR 重试期间保留 C 事实并恢复真实动作、FORBIDDEN/NOT_FOUND 不出现重试或失效动作、重试/读取期间切换身份后丢弃旧响应。在恢复场景内一并断言失败不通知父级成功、实际成功后父状态同步；不为凑数量重复已有接受/拒绝/取消用例。

## 已实际通过的专项

本地生产预览目标 `http://127.0.0.1:4193`，精确源为 main `e1d9a3c`。Chrome 158.0.8127.108，所有故障在浏览器 fetch 边界定向注入，恢复后调用原真实 MSW；不写组件内部 store 来伪造业务成功。

| 专项                           | 结果与观察                                                                                                      |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| 五宽度申请、待处理、已接受页面 | 1440/1280/768/375/320 共 15 页场景；无横向溢出，已测主要触控控件至少 44px，时间错误 ARIA 保留                   |
| 响应区 NETWORK_ERROR           | 桌面 Enter、375px 触屏及 reduced-motion 均可重试；等待时重试入口消失，C 的预约事实保留；恢复真实 API 后取消可用 |
| 失败/成功接缝                  | 注入取消网络失败后仍已接受、预约状态未伪装成功、没有额外预约重读；真实取消成功后 C 更新为已取消，失效动作移除   |
| 业务错误                       | 受控 FORBIDDEN 和 NOT_FOUND 没有“重试”或取消动作，已知父预约事实没有被局部读取错误清空                          |
| 身份与迟到结果                 | 挂起甲的待处理预约响应，切乙后释放旧请求并等其实际完成；乙只可取消，没有重新出现甲的接受/拒绝                   |
| 异常与采集                     | 20 个功能/响应式场景通过；第 21 个是独立视觉对照，采用不匹配。24 张截图；无页面/控制台异常、失败请求或 API 外发 |

[机器记录](../ui/booking-pr21-evidence/browser-review.json)、[脚本原文](../ui/booking-pr21-evidence/review-script.mjs.txt)、[执行输出](../ui/booking-pr21-evidence/browser-review.txt)可追溯。截图：[320px 申请](../ui/booking-pr21-evidence/request-320.png)、[375px 错误](../ui/booking-pr21-evidence/response-error-375.png)、[正在重试](../ui/booking-pr21-evidence/response-retrying-375.png)、[成功同步](../ui/booking-pr21-evidence/response-success-375.png)、[迟到后身份](../ui/booking-pr21-evidence/identity-after-late-response-375.png)。这些为本地精确源实拍，不标成生产截图。

## 工程检查与新版生产范围

`npm run check` 退出 0，类型、Lint、格式、7 文件 89 单元与构建通过：[日志](../ui/booking-pr21-evidence/check.txt)。原全量 Playwright 使用已有 Chrome、2 workers、零重试：102 passed，36.6s，0 skipped/flaky/unexpected：[日志](../ui/booking-pr21-evidence/full-local.txt)。未删改原测试、断言或超时；API/Mock 覆盖率不解释为全 UI。

本轮还按实际 Cloudflare 固定部署 `https://0564b9f0.skillswap-campus-d8x.pages.dev` 核对新主域产物：[版本与 12 项哈希](../ui/booking-pr21-evidence/version-check.json)、[提供方记录](../ui/booking-pr21-evidence/provider-checks.json)。新版真实线上 deployment/journeys 与上一版 1529acf 全量线上结果分别见 [同日生产记录](../PRODUCTION_ACCEPTANCE_2026-12-08.md)，不相互替代。

临时预览已关闭。建议保留已验证的功能修复，由 B 继续按原设计规范收尾展示和持久回归；不重做首页、增加新业务或回滚已合并成果。报告定稿、本人反思和演练仍后置。

## 后续候选修正（不改变上述原版本审查结论）

用户随后授权 A 直接修正，无需再转交 B。既有草稿 PR #23 增量包含预约展示层的 Creative 采用及 5 项持久回归，业务逻辑、原测试与 C 保持不变。实际本机检查、五宽度截图和故障恢复证据见 [修正记录](../development/A-booking-creative-fix-2026-12-08.md)。本段不把旧版视觉失败改写为通过，也不声称候选已合并或上线。
