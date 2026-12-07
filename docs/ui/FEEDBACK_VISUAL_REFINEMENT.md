# PR #4：反馈组件视觉精修

日期：2026-12-04。基线 `2eb800e`，继续 `feature/skills` 与现有 PR #4，不合并。

## 初版差距与实际修改

用户指出初版样本只是沿用颜色，字体、边框和组件缺少设计。对照已认可的 [圆环信号样板](../creative-edition/scheme-c-evidence/selected-proposal.png)、[真实探索页](../creative-edition/scheme-c-evidence/screenshots/explore-1440.png) 与交接包多页面概念图，问题不只是样本页普通字体：组件本身只有 14px 单层文字、同质圆角彩框与小黑色重试药丸，实际也没有完整采用 C 的比例与排版。

| 具体差距               | 当前实现                                                                                                                          |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 品牌字体与正文缺少层级 | 使用已有本地 Anton 状态题签、16px 系统无衬线中文正文；成功反馈使用紧凑的 23px 题签与 15px 正文。不换品牌字体、不用 Anton 排中文。 |
| 四种状态像换色 alert   | 采用顶部局部墨线、开放边界、单角收口、既有纸纹与 4px 纸层；状态不再靠整块粉/绿色背景区分。                                        |
| 左侧小圆只是 bullet    | 圆环与题签、正文对齐，加载、说明、错误和成功使用同族的不同圆环处理。加载没有假进度或无休止旋转。                                  |
| 重试操作比例与 C 不同  | 橙色文字面配独立 42px 黑圆箭头；按钮 124×52px，hover 只转圆钮，active 只缩圆钮，按钮本体与文字不动。                              |
| 兼容性样板取代真实页面 | 当前主证据是实际探索、发布表单、详情状态；旧默认对照图作为历史保留，不能用它代替当前视觉验收。                                    |

英文题签与箭头均 `aria-hidden`，实际中文信息和原生“重试”名称保留。`TAKE NOTE.` 是中性说明题签，因为 `empty` 同时承载搜索无结果和下架说明；不能用它推断业务状态或把下架称为不存在。成功反馈保持紧凑，不让辅助提示成为页面主海报。

## 当前真实浏览器截图

| 场景                            | 桌面                                                       | 手机                                                                                                                      |
| ------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| 探索请求失败与可重试状态        | [1440 全页](feedback-refined-evidence/error-1440.png)      | [375 全页](feedback-refined-evidence/error-375.png)、[320 焦点局部](feedback-refined-evidence/error-detail-320.png)       |
| 表单提交失败，输入保留          | [1440 全页](feedback-refined-evidence/form-error-1440.png) | [375 全页](feedback-refined-evidence/form-error-375.png)、[组件局部](feedback-refined-evidence/form-error-375-detail.png) |
| 真实请求等待中的加载            | [1440 全页](feedback-refined-evidence/loading-1440.png)    | [375 全页](feedback-refined-evidence/loading-375.png)                                                                     |
| 真实搜索空结果 / 下架成功与说明 | —                                                          | [空结果](feedback-refined-evidence/empty-375.png)、[下架成功](feedback-refined-evidence/success-375.png)                  |

截图是实际生产构建中的页面与组件截屏，未重绘像素或合成业务界面。加载仅暂缓一次真实 GET，错误仅注入一次网络失败；释放请求、正常查询、下架和重试保存均使用原 API/MSW。截图前等待字体和有限过渡完成，避免将导航切换的瞬时状态当作最终画面。原始输出及脚本位于本地 `artifacts/creative-edition/shared-feedback/refined/` 与 `node_modules/.cache/feedback-*.mjs`。

[浏览器记录](feedback-refined-evidence/browser-check.json) 包含 1440/375/320 的探索错误、空结果和下架状态，共 9 组；[页面上下文记录](feedback-refined-evidence/context-check.json) 包含 1440/1280/768/375/320 的加载与表单失败，共 10 组。全部无横向溢出，五种宽度均确认 Anton 加载，`pageErrors=[]`，表单键盘重试后均实际保存并显示新帖子。

## 工程与交互检查

- `npm run check` 退出 0：[完整输出](feedback-refined-evidence/check.txt)。类型、Lint、格式、60 项 Vitest 通过；98.33% 语句覆盖率仍只针对 API/Mock。生产构建成功：CSS 71.75kB、主 JS 536.22kB，既有 500kB 提示保留。
- `npx playwright test --config node_modules/.cache/skillswap-playwright.config.mjs` 退出 0：[完整输出](feedback-refined-evidence/e2e.txt)。Chrome `158.0.8127.89`、生产构建、2 workers，**75 passed、2 skipped，44.2s**。原有测试不删不放宽；本次仅追加一项真实鼠标按压/键盘重试回归，原三项反馈测试逐字保留。
- 新回归在普通与 reduced-motion 模式实际按住重试，检查圆标 `scale(0.88)` / `none`、按钮与文字边界不变、移开再释放不误触发、Tab/Enter 仅重试一次并恢复真实列表。题签、箭头不改变按钮可访问名称。
- [交互记录](feedback-refined-evidence/interaction-check.json) 额外保留 375/320 触屏仿真 tap 重试及普通/减少动态按压结果。普通模式仅圆标缩放，减少动态下 `transform: none`、过渡 `0s`；两种模式仍可键盘重试。触屏仿真不是物理设备测试。

两个 skip 仍是待 B/C 完成后的完整 offer/need 业务闭环，不计为通过。工程通过仅说明本轮回归范围，不代表用户视觉已经验收。

## 接入与边界

`CreativeFeedback` 继续接受原来的 `kind`、`children`、`onRetry`。原 `Feedback` 文件与 ARIA 分配不变；包装现在负责自己的题签、正文排版和唯一一个原生重试按钮，直接调用原回调，不自动发请求、不引入状态或新参数。默认组件不渲染第二个重试入口。

字体、纸纹和所有图片均复用现有本地素材；没有增加字体、图片字段或依赖。[只读范围对照](feedback-refined-evidence/source-check.json) 确认与本轮基线相比 A/B/C、公共 App、契约、API、Mock、会话、默认 Feedback、素材、Worker、依赖与其他原测试均未变化。只精修共享品牌反馈和对应规范、证据、追加测试，不重做已认可页面。

独立只读复核实际比较了 C 样板及五张新截图，确认排版、边界、按钮结构已有实质变化；手机表单里反馈纸层嵌套仍可读，未因此扩大修改整个表单。最终视觉结论保留给用户审查，继续在 PR #4 增量交付，不自动合并；临时预览在截图完成后关闭。
