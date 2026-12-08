# 预约区 Creative 收尾：实际开发与验证

日期：2026-12-08。源基线 main `e1d9a3c8eed9f6ee9e7751c1d37de2d4c185c84c`，目标 develop `2c3e3cc`；继续使用 `codex/booking-review-status-2026-12-08` 与草稿 [PR #23](https://github.com/DakerDack/skillswap-campus/pull/23)，不新开 PR，不合并或部署。

## 授权与边界

用户问“这些我们能修正吗，如果可以的话就没必要转交了”，授权 A 直接完成此前发现的预约展示与持久回归缺口。本轮由 Codex 辅助检查、实现和执行验证；B 原有预约业务实现仍归 B，C 的履约实现仍归 C，不将它们记为 A 独立完成。

运行时代码仅改 `BookingRequest.tsx`、`BookingActions.tsx` 和 `booking.css`。两组件最终 JSX 之前的状态、effect、校验、权限、API 与成功回调代码逐字一致；共享契约/API、C、首页/探索、资源、依赖和原测试配置没有变化。[范围对照](../ui/booking-creative-fix-evidence/scope-check.json)。不推进课程材料定稿、个人反思或演练。

## 实际修正

- 采用已有 52px 橙色主动作、独立圆形箭头、透明次动作与圆环详情链接；保留原按钮名称、禁用及请求保护，增加真实请求对应的 `aria-busy`。取消继续是原操作，不增加确认流程。
- 加载、读取错误、操作结果采用现有 `CreativeFeedback`，保留原中文消息。仅 NETWORK_ERROR 提供读取重试；成功后的预约事实与详情链接放在反馈之外，避免嵌套卡片和重复 live 区域。
- 原生时间和留言字段采用纸色、13px 弧角、52px 最小高度与品牌焦点，保留未来时间/UTC 规则。字段错误仍是原 `role=alert`、原 id、原文字和 `aria-describedby` 关联。
- 移除本轮采用公共样式后失用的旧蓝色按钮/链接样式；其他成员和公共品牌样式未改。实拍发现“预约安排”题签仍继承蓝色，局部修正后重新采集截图。

## 自动化回归

在原 `e2e/booking.spec.ts` 后追加 5 项用例；原 11 项原文保留，所有原测试断言、超时和配置均未放宽：

1. 375/320px 主动作尺寸、品牌色、装饰标记、原生日期分段 Tab、Enter 校验、减少动态及无横向溢出。
2. 响应区 NETWORK_ERROR 重试等待时保留 C 事实，失败不触发父级重读，真实取消成功后同步父状态。
3. FORBIDDEN 不提供重试或失效动作，保留已知预约事实。
4. NOT_FOUND 同上，独立覆盖其错误码。
5. 挂起重试后切换身份，释放旧身份的真实 API 响应并等其实际完成，不能恢复旧身份权限。

故障在浏览器 fetch 边界注入；恢复继续调用原 MSW API，不直接写组件状态或伪造成功数据。测试内区分 C 首次读取与 B 随后读取，属于当前组合顺序的已知耦合；若将来消除重复读取，应相应更新注入定位，不能直接删除边界断言。

先运行新视觉回归，旧界面确实在 `45 >= 52` 断言失败：[红灯](../ui/booking-creative-fix-evidence/red.txt)。初次测试代码的 Window 类型声明和“一次 Tab 离开日期控件”假设分别导致编译和测试失败，已修正测试声明并尊重原生日期分段；没有改产品来迎合该假设，也没有放宽原用例。最终全量为 107 项，零重试通过。

## 实际检查结果

| 命令/检查                                                                                                                                                                 | 结果                                                          | 适用范围                                                                                                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`                                                                                                                                                           | PASS：类型、Lint、格式、7 文件 89 单元、生产构建              | [完整日志](../ui/booking-creative-fix-evidence/check.txt)；98.33% statements 仅指既有 API/Mock 覆盖范围                                                                                                 |
| `npx playwright test --config node_modules/.cache/skillswap-playwright.config.mjs --retries=0 --reporter=line,json`                                                       | PASS：107 项，0 skipped/flaky/unexpected                      | [全量日志](../ui/booking-creative-fix-evidence/full-local.txt)；已安装 Chrome、2 workers；保留原配置，仅本机适配浏览器与预览端口                                                                        |
| 本地预览五宽度与交互专项                                                                                                                                                  | PASS：20 个功能/响应式场景，独立视觉采用对照也匹配；27 张截图 | [机器记录](../ui/booking-creative-fix-evidence/browser-review.json)、[脚本](../ui/booking-creative-fix-evidence/capture-script.mjs.txt)、[输出](../ui/booking-creative-fix-evidence/browser-review.txt) |
| `SKILLSWAP_RELEASE_URL=http://127.0.0.1:4193 npx playwright test --config node_modules/.cache/booking-creative-mobile.config.mjs --project journeys --reporter=line,json` | PASS：16 项，375px 触屏，包含 deployment 依赖与两条完整流程   | [日志](../ui/booking-creative-fix-evidence/mobile-journeys.txt)；复用原线上测试，但目标是本地候选预览，不是 Cloudflare                                                                                  |

本机适配配置、采集脚本原文与源码指纹同存 [证据目录](../ui/booking-creative-fix-evidence/)。预览测试结束即关闭。原 500kB 构建警告保留，不借本次展示收尾做拆包或无关重构；CI 以 PR #23 对应提交的实际结果为准。

## 真实截图与交互观察

- [1440px 申请](../ui/booking-creative-fix-evidence/request-1440.png)、[1280px 待处理](../ui/booking-creative-fix-evidence/pending-1280.png)、[1440px 待处理](../ui/booking-creative-fix-evidence/pending-1440.png)、[768px 已接受](../ui/booking-creative-fix-evidence/accepted-768.png)。
- [375px 申请](../ui/booking-creative-fix-evidence/request-375.png)、[320px 申请](../ui/booking-creative-fix-evidence/request-320.png)、[375px 错误重试](../ui/booking-creative-fix-evidence/response-error-375.png)、[等待恢复](../ui/booking-creative-fix-evidence/response-retrying-375.png)、[成功同步](../ui/booking-creative-fix-evidence/response-success-375.png)。
- [字段焦点](../ui/booking-creative-fix-evidence/request-controls-focus.png)、[悬停](../ui/booking-creative-fix-evidence/primary-hover.png)、[按压](../ui/booking-creative-fix-evidence/primary-pressed.png)。

逐区看过桌面、320px、错误与字段局部实拍。与 [旧蓝色主动作](../ui/booking-pr21-evidence/B-primary-detail.png) 对照，本次主动作达到既有 52px 规格并采用同一圆环结构，字段和反馈不再残留蓝色默认样式；未重排首页、增加装饰区或复制预约事实。桌面 Enter、375px touch 重试、鼠标圆标旋转/缩放及减少动态均实际断言，按钮本体与文字不位移；专项没有页面异常、控制台错误、失败请求或 API 外发。

**工程结论：候选修正完成，可审阅代码和截图；不代替用户最终视觉验收。** 当前正式生产仍按 [e1d9a3c 记录](../PRODUCTION_ACCEPTANCE_2026-12-08.md)解释，候选未部署。下一步是 PR #23 评审；经用户授权集成和发布后，对新 SHA 重跑真实生产验收。
