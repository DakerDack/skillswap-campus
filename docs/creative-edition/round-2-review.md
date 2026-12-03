# Creative Edition / 第二轮视觉审阅

> **历史轮次记录，非当前交付状态。** 本文保留该轮次当时的时间、检查结果、审阅和未提交等事实，不回写为后续状态。当前授权、主题恢复、最终验证与提交/PR 状态见 [最终交付说明](final-delivery.md)。

2026-12-03。状态：**两页本地样板待用户视觉验收**。工程与交互检查结果见下，不能据此宣布视觉达标。第一轮未获接受；原记录与截图保留，没有覆盖为“已验收”。

## 项目与参考检查

- 当前工作区 `D:\SkillSwap Campus`，分支 `feature/ui-redesign`，HEAD 为 `f41589f`（已合并 A 的 develop 基线）。本轮没有提交、推送、PR 或合并操作，工作区保留未提交改动。
- 已阅读设计交接的 `DESIGN_BRIEF.md`、完整 `CODEX_PROMPT.md`，重新实际查看 01 原始灵感、02 编辑式方向、03 完整高保真多页概念、04 反例；与本轮修改前真实 1440、1280、375px 截图比较。交接包中的全站路线没有被当成本轮扩展授权。
- 实施前先完成 [分区视觉差距清单](round-2-gap-list.md)。业务继续以现有 CONTRACT、CODEX_START 和课程 V1.1 为准；只使用现有 Listing 字段和两条种子，不新增评价、用户统计、关注、支付或图片上传。

## 首页视觉重构

原左右两块的展示改为跨网格画布：超大品牌字与橙纸相接，透明人物为主片，编程照片为副片，透明相机为前景；纸纹、便签、细线与局部接触影构成层次。中文说明和两个真实 CTA 位于独立操作层，不被素材挡住。

第一批实拍后发现相机与主片权重接近、手机拼贴太高，已缩小前景相机约两成，手机拼贴收至 280px（320px 下 275px）。独立复核又指出人物仍被矩形照片框住，随后使用内置 imagegen 对原虚构人物做透明背景编辑，接入透明轮廓，移除矩形边框，重新实拍；没有把该差距只列为待办。移除了合成后对比度不佳的微型装饰字。

下半部不再是巨大 GIVE 演示加一条文本：两条真实记录各有完整视觉卡，以宽窄、高低、轻微角度形成节奏；发布入口不伪装成第三条帖子。

## 探索页视觉重构

取消普通文字列表与重复 GIVE 侧栏。真实摄影供给为橙纸/相机卡，真实 Python 求助为深色/电脑实拍卡，两者不等宽、不同高度并错位；下方是明确引用同批记录的速查索引。API 返回 0/1/更多条时按真实数量展示，未知类别使用文字封面，不造新数据填空。

卡片正面显示实际题名、类型和分类；背面显示该条描述和发布者，作者、状态与独立详情入口始终可用。440ms 的真实 3D 翻转支持点击、Enter/Space 和触屏往返，reduced-motion 保留内容切换；背面通过 aria-describedby 向辅助技术提供实际说明。首页和探索使用同一实卡组件，不再是独立功能演示。

并排查看真实中间态时又发现固定题头与旋转纸片分离的接缝，已将题头移入正反卡面，使真实标题、类型与图像一起翻转；独立语义标题和详情链接仍保留，非当前面通过 aria-hidden 避免重复播读。该修正后重新运行全量检查并更新截图。

实拍后已解决摄影辅助英文被相机盖成残字的问题：桌面划出完整字列，手机横排在物件上方。探索页压缩重复计数/分区及页头，手机搜索跨行、供需与分类并排，保留可见标签和 44px 控件。结果顶部在 1440px 约 y478、375px 约 y670，不再是初稿约 y590/y940 的稀疏结构。

## 素材与 AI 协作证据

保留本地 Anton 与 OFL；新相机、编程桌面、纸纹，以及从上一轮原创人物编辑出的透明轮廓，均由内置 imagegen 生成或编辑。原 PNG 直接复制并核对哈希；没有下载参考图作为页面素材，没有 Python 改图。图片是明确的编辑配图，未伪造用户上传字段或真实作者头像。

完整 prompt、输入、来源、尺寸与 SHA256 见 [素材记录](../../public/creative/round-2/SOURCE.md)。独立任务分别承担参考审查、首页构图和素材/浏览器异常诊断；最终源代码接线、真实浏览器复核、自修正和全量回归由主任务统一执行，未虚构个人手工开发证据。

## 工程检查

最终代码执行 `npm run check`，退出 0。原始输出：check.log（本地归档：`artifacts/creative-edition/round-2/check.log`）。

| 检查       | 实际结果                                                                             |
| ---------- | ------------------------------------------------------------------------------------ |
| TypeScript | `tsc -b --pretty false` 通过                                                         |
| ESLint     | 全量 `eslint .` 通过                                                                 |
| Prettier   | 源码与文档格式检查通过；生成截图/报告及只读参考包在现有忽略范围内                    |
| Vitest     | 3 个文件，51 个测试通过                                                              |
| 生产构建   | 成功，约 525.33kB JS 主 chunk；保留超过 500kB 的现有 Mock 体积警告，没有调高阈值隐藏 |

覆盖率 98.33% 是当前配置覆盖的 API/Mock/表单逻辑统计，不是整套 UI 或业务闭环覆盖率。

## 浏览器回归

最终执行 `npx playwright test --config node_modules/.cache/skillswap-playwright.config.mjs`，使用本机 Chrome `158.0.8127.89`，退出 0：**41 passed、2 skipped，18.5s**。包含 14 个 Creative 检查、17 个 A 模块回归、10 个公共冒烟；两个跳过仍是待 B/C 集成的完整业务流程，未算作通过。原始输出：e2e.log（本地归档：`artifacts/creative-edition/round-2/e2e.log`）。

实际覆盖键盘/触屏双向翻转、两实卡独立状态、reduced-motion、背面可访问说明与详情导航、关键词及组合筛选、发布/编辑/上下架、身份隔离、加载/空/错误/重试及共享路由接缝。现有用例没有为通过而删除。

## 截图与实际操作检查

另用生产预览执行截图脚本，按真实主导航切换页面；两页在 1440、1280、768、375、320px 共十个记录均无横向溢出，Anton 已加载，所有图片加载成功，活动页面 `pageErrors=[]`。额外完成真实关键词搜索、供需+精确分类筛选、详情导航、触屏翻转、代码卡手机背面不裁说明等九个交互记录。手机为 Chrome 触屏仿真，不称为物理手机实测。

- 完整浏览器元数据（本地归档：`artifacts/creative-edition/round-2/after/browser-check.json`）
- 并排对照审阅页（本地归档：`artifacts/creative-edition/round-2/review.html`）：参考 03 的首页/探索区域、完整 02 与真实截图分别展示；仅审阅页以 CSS 裁切参考区域，产品没有使用参考截图。

| 页面 | 1440px                                                                        | 1280px                                                                        | 375px                                                                        |
| ---- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| 首页 | 全页（本地归档：`artifacts/creative-edition/round-2/after/home-1440.png`）    | 全页（本地归档：`artifacts/creative-edition/round-2/after/home-1280.png`）    | 全页（本地归档：`artifacts/creative-edition/round-2/after/home-375.png`）    |
| 探索 | 全页（本地归档：`artifacts/creative-edition/round-2/after/explore-1440.png`） | 全页（本地归档：`artifacts/creative-edition/round-2/after/explore-1280.png`） | 全页（本地归档：`artifacts/creative-edition/round-2/after/explore-375.png`） |

摄影技能卡：正面（本地归档：`artifacts/creative-edition/round-2/after/photo-front.png`）、110ms 真实转场（本地归档：`artifacts/creative-edition/round-2/after/photo-flip-mid.png`）、背面（本地归档：`artifacts/creative-edition/round-2/after/photo-back.png`）、键盘焦点（本地归档：`artifacts/creative-edition/round-2/after/photo-keyboard-focus.png`）、手机背面（本地归档：`artifacts/creative-edition/round-2/after/photo-back-mobile.png`）。中间态是在真实点击后暂停实际 CSS transition 于 110/440ms，非另画的假透视图。

代码求助卡：正面（本地归档：`artifacts/creative-edition/round-2/after/code-front.png`）、背面（本地归档：`artifacts/creative-edition/round-2/after/code-back.png`）、手机背面（本地归档：`artifacts/creative-edition/round-2/after/code-back-mobile.png`）。另有 搜索结果（本地归档：`artifacts/creative-edition/round-2/after/search-python-1440.png`）、筛选结果（本地归档：`artifacts/creative-edition/round-2/after/filter-photo-1440.png`）、真实详情导航（本地归档：`artifacts/creative-edition/round-2/after/detail-navigation-1440.png`）。

## 仍未达到参考的部分

- 人物已脱离矩形相框，但纸边仍比 03 的扫描撕纸更几何化；人物姿态、标题与人物/物件的穿插位置、细粒度材质和局部手作痕迹仍不相同，不能称为高保真复刻。
- 探索仍偏海报展示，未达到 02 的表格式扫描密度。1440px 下首个详情入口约从 y901 开始，1000px 高视口可完整看到，900px 高仍需少量滚动；没有谎称此前 900px 密度目标完全达到。
- 初始只有两条真实记录，与概念稿多行、多类别内容的丰富度不同；没有为接近参考而造假数据。手机首页仍较长，是保留品牌大字、两个可用 CTA 和两张实卡的当前取舍。

## 浏览器异常与范围边界

早期截图脚本连续 full-document `goto` 曾捕获 MSW 的 `Failed to update a ServiceWorker…: Not found`，失败记录保留。Worker URL 实测 HTTP 200；受控注销后旧 registration 的 update 可复现同文错误，60 次普通导航诊断却未自然复现，因此只将注销/更新竞态列为证据支持的解释，不宣称根因已稳定复现或已修复。最终站内导航截图无异常。详见 诊断及原始证据（本地归档：`artifacts/creative-edition/round-2/diagnostics/diagnosis.md`）。本轮没有修改公共 Mock 去扩大任务。

B/C、共享 API、contracts、session、Mock、状态/权限均没有代码改动；既有详情、发布和个人区没有全面重做。CONTRACT 的当前差异仅是第一轮已有的视觉作用域说明，本轮未改变共享契约。`git diff --check` 通过。保留未提交工作区与 4189 本地预览，交付截图后停在本轮两页样板，等待用户分别验收视觉与功能。
