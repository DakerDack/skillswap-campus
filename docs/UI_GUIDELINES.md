# SkillSwap Campus / UI 约定

原蓝白约定仍适用于未改版的业务页面。Creative Edition 第三轮保留第二轮首页与探索视觉方向，详情、发布、个人及 B/C 业务页面不重做；公共导航只在小屏改善可访问布局。

## Creative Edition 第三轮定向精修

第二轮方向已获用户基本认可。第三轮在本地 feature/ui-redesign 保留品牌字体、色彩、Hero 拼贴和翻转设计，仅精修导航、数据排布、配图适配与 Worker 稳定性，不合并 develop，不扩全站业务范围。

### Tokens 与字体

CSS 变量集中在 src/app/creative/creative.css：--creative-orange #F5793B、--creative-ink #151515、--creative-paper #F8F5EF、--creative-muted #DED8CF、--creative-sage #97B6AC。--font-display 使用本地 Anton（仅英文品牌/Display），中文继续高可读系统无衬线。字体 OFL 许可、原创生成照片来源及完整 prompt 见 public/creative/ASSET_SOURCES.md、SOURCE.md 和 round-2/SOURCE.md。图片仅作品牌拼贴或明确标注的编辑配图，不是帖子上传字段。

### 版式与动作

- 首页采用跨网格画布，让巨大 SKILL/SWAP、摄影人物、编程实拍、相机前景、纸纹与便签形成叠层。探索和发布 CTA 保持独立操作层，不能被图像遮挡。
- 探索按当前筛选结果确定最多两条速览，优先包含 offer/need，再按返回顺序补足；其余帖子进入紧凑列表，同一 ID 只在一个区域出现。没有剩余时不渲染更多区；没有数据时保留原空状态，不造填充。
- 首页与探索统一根据当前类别和题名选择主题：摄影/编程使用原相机与代码影像，未知、组合或不明确类别回退到纸纹、当前类别文字与既有品牌双斜线。不按帖子 ID 固定图片，也不允许页面强制把已知主题降为纯文字封面。编辑后重新计算；翻转和详情入口保留。
- FlipSkill 接收原 Listing，使用 perspective/preserve-3d/backface-visibility，440ms 翻转；正面展示真实标题和类别，背面展示真实说明。原生 button 支持点击、Enter/Space 和触屏双向返回，作者、状态与独立详情链接始终可见。视觉卡标题最多两行，完整题名仍保留于语义名称及详情页。
- fine-pointer hover 倾斜不超过4°；入场420ms，不锁滚动。prefers-reduced-motion取消3D过渡/入场/大位移，用正反面可见性切换保留功能。
- 1440/1280为桌面布局，768收拢；375/320把文案与 CTA 放在浅拼贴前，搜索跨行、供需和分类并排，结果为单列实卡。≤760px 公共导航常显3+2两行，不使用挤成一排的小字或隐藏入口；控件至少44px，焦点可见，保留原生Tab/Enter操作。

### 作用域与 B/C 采用方式

公共 App 只对 / 和 /explore 加 creative-preview。其导航、页脚、容器覆盖均受该class限制；其他页面不继承 Creative 样板外观。探索在 ListingsResults 的 editorial 展示分支使用新条目，MyListingsPanel 仍使用原列表卡片。API/状态/身份/路由路径、A具名导出与B插槽不变。

B/C 后续可在视觉方向确认后按需采用 tokens、直角/轻圆角、斜切主按钮、44px控件、明确状态反馈；本轮不要求它们改业务代码、API或正在进行的页面。现有 Feedback 仍可继续使用，品牌整合待下一阶段。

第三轮方向通过后的主题卡收尾与真实验证见 docs/creative-edition/final-delivery.md，原始各轮记录与截图保留。用户已授权验证后提交 feature/ui-redesign 并创建面向 develop 的 PR；保留最终代码审查，不自动合并。

## 原业务页面基线

## 颜色与间距

| 用途     | 值                    | 用法                                     |
| -------- | --------------------- | ---------------------------------------- |
| 正文     | `#142134`             | 标题与主要内容                           |
| 次级文字 | `#52647b`             | 作者、分类、补充说明                     |
| 主操作   | `#356fd1`             | 白字主按钮；悬停使用 `#2453a1`           |
| 链接     | `#2453a1`             | 正文链接保持下划线，按钮链接使用明确边界 |
| 表面     | `#ffffff` / `#f5f7fb` | 卡片白底，沿用应用页面底色               |
| 控件边界 | `#8495ab`             | 输入框与次按钮边框                       |
| 错误     | `#912334` / `#fff2f3` | 清楚的错误文字和浅色背景                 |
| 成功     | `#20543e` / `#edf7f2` | 清楚的成功文字和浅色背景                 |
| 键盘焦点 | `#1f55a5`             | 3px 外轮廓，距控件 3px                   |

间距使用 8、12、16、20、24、32px；表单字段间距 20px，卡片间距 20px。正文与输入内容使用 16px、约 1.6–1.7 行高；补充信息不小于 13px。字段和卡片都允许长文本换行，帖子描述保留换行。

## 页面与表单

- A 模块仅使用 `listings-*` / `listing-*` 类，不写全局 `button`、`input`、`h1` 等覆盖。公共反馈样式仅使用 `feedback-message*` 类。
- 桌面筛选栏为四列，700px 及以下为一列；卡片列数按可用宽度自动变化。禁止用固定宽度撑破手机页面。
- 表单桌面为两列，描述跨列；手机为一列。详情的 `dl.listing-facts` 使用 `div` 包住每组 `dt` / `dd`。
- 每个字段有可见 `label`；辅助文字和就地错误用 `aria-describedby` 关联，非法字段设置 `aria-invalid="true"`。错误说明具体问题与修复方法，不能只改变边框颜色。
- 提交失败可在表单顶部展示 `.listing-form-errors`，保留就地错误；校验后将焦点移到错误摘要或首个错误字段，不在每次输入或失焦时抢焦点。
- 按钮和主要链接触控区域至少 44×44px；相邻操作保留至少 8px 间距。保留键盘焦点轮廓。请求期间禁用重复提交，并用可见文字说明处理中。
- 主操作使用 `.listings-button`；返回、重置等次操作追加 `.is-secondary`。取消操作使用 `type="button"`，避免误提交表单。
- 类别、上下架和 offer/need 同时有文字，不能只用颜色区分。卡片标题和详情正文允许长中文、英文、URL 换行。

## 共享反馈组件：按需使用

直接从 `src/shared/ui/Feedback.tsx` 导入，组件会导入自己的 CSS。它只显示传入内容，不读取 API、管理业务状态或自动重试。

```tsx
import { Feedback } from '../../shared/ui/Feedback';

<Feedback kind="loading">正在加载技能信息…</Feedback>
<Feedback kind="error" onRetry={reload}>加载失败，请重试。</Feedback>
<Feedback kind="empty">暂时没有符合条件的技能，试试调整筛选。</Feedback>
<Feedback kind="success">修改已保存。</Feedback>
```

`kind` 支持 `loading`、`error`、`empty`、`success`。错误使用 `role="alert"`；加载和成功使用 `role="status"`；空结果为普通区块，避免频繁重复播报。传入 `onRetry` 时显示“重试”按钮；请求和重试是否可用由调用页面控制。

调用方传入简洁、明确的状态文字。不要在已有 `role="alert"` 的容器里再嵌套错误 Feedback，也不要为每张卡片建立独立 live 区域。B/C 可按需采用此组件，无需改变模块导出、共享 API 或业务契约。

## 验证边界

检查 320px 手机宽度、桌面宽度、键盘 Tab 焦点、长文本、加载/错误/空结果/成功以及重复点击。状态提示组件与 CSS 本身不证明业务流程正确；业务断言与实际执行结果由对应模块测试记录，不在本文预填通过结论。
