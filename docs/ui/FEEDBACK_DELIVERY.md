# A 公共 UI 收口：规范与可选反馈外观

本文件保留初版的工程验证记录。用户认为其字体、边框与组件细节未延续已认可的设计，未通过视觉审查。当前修正版与真实页面截图见 [反馈视觉精修](FEEDBACK_VISUAL_REFINEMENT.md)；初版样本不作为当前视觉交付。

日期：2026-12-04（Asia/Shanghai）。用户授权先完成现行控件规范和共享反馈两项；基线为已合并 PR #3 的 `74ba73b`，工作分支 `feature/skills`。

## 可直接采用的结果

- [当前 UI 约定](../UI_GUIDELINES.md) 将当前范围与历史阶段分开；[控件采用说明](CREATIVE_COMPONENTS.md) 给出实际主/次操作、原生字段、错误关联、禁用及减少动态的用法。
- 新增 `src/shared/ui/creative/CreativeFeedback.tsx`，通过 `ComponentProps<typeof Feedback>` 复用原参数，用一个局部包装提供纸色、圆环、错误/成功层级和重试外观。原 `Feedback.tsx`、`Feedback.css` 完全不变。
- A 的反馈实例明确采用新组件，并移除三处文件中的旧反馈覆盖；正常页面结构、按钮、筛选与业务回调保持。B/C 不自动采用，也不需要等待：可从自己的模块直接导入，不依赖 `.creative-preview`、A 私有样式或整页主题。
- 没有增加组件库、产品路由、业务状态、依赖或全局换肤；现有按钮示例的完整行为仍需既有整页主题，说明中明确禁止 B/C 用局部 `.creative-preview` 强行套用。

## 实际截图

| 材料                                 | 截图                                                                                                |
| ------------------------------------ | --------------------------------------------------------------------------------------------------- |
| 默认与 Creative 四类反馈并存，1440px | [组件样本](feedback-evidence/component-samples-1440.png)                                            |
| 同一独立组件样本，375px              | [手机样本](feedback-evidence/component-samples-375.png)                                             |
| 实际探索请求失败：旧反馈 / 新反馈    | [修改前局部](feedback-evidence/error-before-375.png)、[修改后全页](feedback-evidence/error-375.png) |
| 新重试按钮的 320px 键盘焦点          | [局部](feedback-evidence/error-detail-320.png)                                                      |
| 真实搜索无结果 / 真实下架成功与说明  | [空结果](feedback-evidence/empty-375.png)、[下架反馈](feedback-evidence/success-375.png)            |

独立组件样本由实际 TSX 经 JSX 转换后静态渲染，在真实 Chrome 加载默认与 Creative CSS；它只是样式隔离样本，四类提示不是业务数据，不是产品新增页面，样本本身不证明回调可用。回调由下面真实页面的请求与交互单独验证。前后截图未改写像素，原始文件和采集脚本保留本地 `artifacts/creative-edition/shared-feedback/`、`node_modules/.cache/feedback-*.mjs`。

## 工程检查

`npm run check` 退出 0，见 [完整输出](feedback-evidence/check.txt)：

- TypeScript、ESLint、Prettier 全部通过。
- Vitest 4 文件、60 项通过；API/Mock 语句覆盖率 98.33%，不是组件整体覆盖率。
- 生产构建成功：CSS 69.08kB，主 JS 535.65kB。原有超过 500kB 的构建提示保留，没有改警告阈值或为此扩大优化范围。

首次普通沙箱执行在 Vitest 配置的 esbuild 子进程处报 `spawn EPERM`，未算通过；允许正常子进程后完整重跑，使用同一检查命令和门槛获得上述结果。没有重新安装依赖。

## Playwright 与真实交互

`npx playwright test --config node_modules/.cache/skillswap-playwright.config.mjs` 退出 0：**74 passed、2 skipped，33.5s**，见 [完整输出](feedback-evidence/e2e.txt)。本机 Chrome `158.0.8127.89`、生产构建、2 workers；项目原配置与全部原测试不变。两个 skip 仍是待 B/C 完成后的完整 offer/need 流程，不能作为通过。

新增永久回归 `e2e/creative-feedback.spec.ts` 共 3 项：

1. 暂缓一次真实 GET 检查 loading，释放后显示真实列表；真实筛选产生 empty；真实 POST 后显示 success。保留 status/alert 与空态非 live region 语义。
2. 320px、reduced-motion 下单次 POST 网络失败保留输入；Tab/Enter 可用的原生重试按钮至少 44×44px，键盘重试后真实 API 只新增一条。
3. 将真实反馈 DOM 复制为纯样式夹具，放到整页主题外检查默认蓝白外观不变，Creative 无主题变量时仍可采用；不改 API 数据，不用夹具声称业务完成。

[浏览器记录](feedback-evidence/browser-check.json) 包含 1440/375/320 的错误、空结果、成功和独立样本共 12 组，无横向溢出、`pageErrors=[]`。实际页面的错误仅注入一次网络失败，重试与所有正常读取/下架由现有 API/MSW 处理。

[交互记录](feedback-evidence/interaction-check.json) 额外验证 375/320 Chrome 触屏仿真 tap 重试后恢复真实数据；不是物理手机测试。鼠标按住时圆标实际缩放为 `0.85`，按钮自身边界不变；减少动态时圆标 `transform: none`、过渡 `0s`，两种模式都能用 Enter 重试恢复。首轮鼠标采集未把按钮滚入视口，未触发 active；修正采集准备后保持原缩放断言重跑，没有修改产品或放宽断言。

## 范围与后续

[只读源码对照](feedback-evidence/source-check.json) 确认：将 A 两个 TSX 的新反馈 import/标签恢复后，经同一 Prettier 规范化，与基线逐字一致；B/C、API/contracts/Mock/session、公共 App、首页、FlipSkill、素材、Worker、依赖及全部 11 个原 E2E 文件无变化。新 CSS 仅作用于明确的 `.creative-feedback` 包装，不通过 A 页父级选择器影响插槽内组件。

本轮提供可选公共 UI，不代替预约与履约开发，也不代替完整产品验收。`onRetry` 的时机、请求期间是否显示回调、成功和错误都由调用页控制；包装不请求 API、不增加 `disabled` 参数、不改变原 ARIA。B/C 按自己的实际状态采用，后续合并仍保留审查。
