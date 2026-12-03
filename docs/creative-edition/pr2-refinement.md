# PR #2：首页下半、探索与组件精修

> 后续控件审查：用户认为本轮按钮与选项仍过素。最新按钮、原生选项展开、点击反馈与真实验证见 [控件精修](controls-refinement.md)；本文保留上一增量的版式审查快照。

2026-12-03，继续使用 `feature/ui-redesign → develop` 的现有 PR #2，不新建 PR、不合并。对照基线为 `f33d3e8e061b810613732977d0dfd70e0ba0d87c`。本轮交付新的视觉审查材料；工程通过不代表用户已通过视觉验收。

## 逐区域对照

| 区域         | 原页面问题                                 | 本次修改与实拍观察                                                                               |
| ------------ | ------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| 首页上半     | 已获认可，需保护                           | Hero JSX、人物拼贴、86个相关CSS规则、动画、字体与祖先布局规则保持一致；三组验收宽度DOM与尺寸一致 |
| 首页技能展示 | 内容内缩、两卡倾斜和垂直错位过大，重心偏移 | 明确12栏：编号1栏、标题8栏、入口3栏；真实海报各6栏，同高度、同基线，底层纸张保留轻微错位         |
| 首页展示后   | 单行文案收尾，缺少业务节奏                 | 12栏三步流程，每步4栏，连接现有发布、探索和预约页面；手机按编号紧凑纵向排列                      |
| 页脚         | 细线加小字，视觉结束不明确                 | 品牌字、现有导航与演示说明组成黑色页脚，局部橙色起边，手机分行排列                               |
| 探索工具栏   | 输入框简单横排，主次操作缺少分组           | 浅纸色工具栏、分组标题、搜索图标、标签与48px控件；主按钮局部斜切橙色底线，清空采用开放底边       |
| 探索实卡     | 卡宽、倾角与信息缺少共同基准               | 两卡各6栏，同360px海报高度，仅第二张8px轻错位；统一数量区、作者与44px详情入口                    |
| 0/1/多条     | 需适应真实数据，不能造填充                 | 0条清楚空态；1条独立海报最大840px；2条双卡；6条为2海报+4紧凑行，每个ID仅一次                     |
| 卡片细节     | 黑框、硬影、装饰框较重                     | 双层浅纸背衬、纸纹、独立信息带、轻底边及统一箭头；保留相机/代码主题、未知类别机制和3D翻转        |
| 翻转中途     | 复核发现纸面投影遮住部分详情文字           | 详情建立独立操作层；同一110ms真实中间帧做前后命中对照，修正后可进入原详情页                      |

手机工具栏具有更清楚的分组，因此比旧版占用更多纵向空间；没有为把首卡提前而压缩标签和触控区域。首页上半不适用本轮新按钮外观，原CTA和构图保留。

## 全页截图

全部由真实生产预览中的 Chrome `158.0.8127.89` 拍摄，使用当前API的两条种子帖子，不是设计效果图。

| 页面 | 1440px                                                   | 1280px                                                   | 375px                                                   |
| ---- | -------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------- |
| 首页 | [全页](refinement-evidence/screenshots/home-1440.png)    | [全页](refinement-evidence/screenshots/home-1280.png)    | [全页](refinement-evidence/screenshots/home-375.png)    |
| 探索 | [全页](refinement-evidence/screenshots/explore-1440.png) | [全页](refinement-evidence/screenshots/explore-1280.png) | [全页](refinement-evidence/screenshots/explore-375.png) |

另实际检查768/320px，两页共10组宽度检查无横向溢出，Anton与所有图片加载成功，实卡基线和尺寸见 [浏览器证据](refinement-evidence/browser-check.json)。手机为Chrome触屏仿真，未声称物理设备测试。

## 对照板与组件局部

对照板通过浏览器编排真实截图，保持相同缩放比例，不能作为新的页面稿。

- [首页下半前后](refinement-evidence/comparison/home-lower-before-after.png)
- [探索全页前后](refinement-evidence/comparison/explore-before-after.png)
- [375px两页前后](refinement-evidence/comparison/mobile-before-after.png)
- [组件细节与翻转修正前后](refinement-evidence/comparison/component-details.png)

独立局部：[工具栏默认](refinement-evidence/screenshots/toolbar-default.png)、[键盘输入焦点](refinement-evidence/screenshots/toolbar-keyboard-focus.png)、[主按钮悬停](refinement-evidence/screenshots/toolbar-button-hover.png)、[按住状态](refinement-evidence/screenshots/toolbar-button-pressed.png)、[详情箭头悬停](refinement-evidence/screenshots/detail-link-hover.png)。

真实卡片：[摄影正面](refinement-evidence/screenshots/photo-front.png)、[背面](refinement-evidence/screenshots/photo-back.png)、[3D中间帧](refinement-evidence/screenshots/photo-flip-mid.png)；[编程正面](refinement-evidence/screenshots/code-front.png)、[背面](refinement-evidence/screenshots/code-back.png)；[手机触屏背面](refinement-evidence/screenshots/touch-back-375.png)、[未知类别](refinement-evidence/screenshots/generic-covers-375.png)、[reduced-motion背面](refinement-evidence/screenshots/reduced-motion-back.png)。

真实数据排布：[0条桌面](refinement-evidence/screenshots/zero-1440.png)/[手机](refinement-evidence/screenshots/zero-375.png)，[1条桌面](refinement-evidence/screenshots/one-1440.png)/[手机](refinement-evidence/screenshots/one-375.png)，[6条桌面](refinement-evidence/screenshots/six-records-1440.png)/[手机](refinement-evidence/screenshots/six-records-375.png)。四条额外帖子仅经现有Mock API临时创建用于验收，未写入seed，未当作真实用户活动。

## 类型、Lint与格式检查

执行 `npm run check`，包括全量TypeScript、ESLint、Prettier、Vitest覆盖率和生产构建，退出0。最终输出见 [check.txt](refinement-evidence/check.txt)。全部通过。

## 单元测试

原4文件、60项测试全部通过，原测试与阈值没有删除或放宽。98.33%语句覆盖率仍只针对原配置的API/Mock范围，不是UI整体覆盖率。

## 生产构建

构建成功，主JS为528.67kB。原有Mock包带来的超过500kB提示仍保留，没有隐藏警告、调高阈值或为视觉任务重构打包。

## Playwright与真实交互

执行 `npx playwright test --config node_modules/.cache/skillswap-playwright.config.mjs`，退出0：**64 passed、2 skipped，31.3s**，见 [e2e.txt](refinement-evidence/e2e.txt)。本机配置仅指定已安装Chrome和独立生产预览端口；仓库原Playwright配置及CI安装方式不变。

原64项测试完整保留，本次仅增加2项：流程区键盘导航到现有页面；真实翻转中途详情入口的命中与导航。鼠标、Enter/Space、触屏tap、reduced-motion、搜索、供需/分类筛选、清空、身份切换、CRUD、去重、编辑类别主题切换、刷新/深链及Worker专项仍在完整回归中。

两个原有skip仍是待B/C集成的完整业务闭环，不计为通过。流程区明确保留预约/履约页面仍在开发的说明，不借助展示宣称B/C已实现。

翻转修正的独立对照见 [flip-layer-control.json](refinement-evidence/flip-layer-control.json)：同一真实动画暂停110ms、采样点均在视口内，仅切换footer层叠；原层叠在文字区被背面截获，修正后三点均命中详情。测试开发初次漏了滚动到入口的准备，曾产生视口外误报；已修正测试准备，保留三点断言和实际点击，未降低条件。原始失败日志保留在本地过程目录。

另有实拍脚本的10组响应式检查、真实详情导航、身份切换、0/1/6条结果、未知类别、触屏与reduced-motion实测；最终 `pageErrors=[]`，见 [browser-check.json](refinement-evidence/browser-check.json)。

## 保留范围与视觉验收边界

[独立保护审计](refinement-evidence/protection-audit.json) 对比 `f33d3e8`：Hero JSX前缀4177字节、CampusCollage1342字节、86个Hero规则及字体/布局/动画完全一致；图片和字体的Git内容哈希一致。B/C、共享契约、API、状态、Mock/Worker、路由及插槽无修改。FlipSkill的TSX只增加详情链接视觉class，主题选择与状态逻辑不变。

[Hero渲染差异分析](refinement-evidence/hero-render-difference.json) 是只读PNG逐像素对照。DOM与尺寸一致，但最终PNG仍有少量像素差异，不能声称逐像素完全相同；不据此修改已认可区域，也不在缺乏证据时归因。

保留素材及来源说明，没有新增图片、用户数、评价、关注或业务字段。Codex协作包含首页/探索/组件三个限定子任务、独立源码审计与截图复核、主任务实测及复核后层叠修正，不伪装为完全手写。原始过程保留本地 `artifacts/creative-edition/pr2-refinement/`；仓库仅保存关键验收材料，入库日志仅统一换行并去除行尾空格，未改写结果。

当前取舍：单条结果保留840px上限以维持海报比例；手机工具栏优先明确分组；流程连接现有页面，不能证明B/C闭环。本轮未增加装饰功能，是否接受仍由用户审阅截图决定。
