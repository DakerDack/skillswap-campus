# Creative C 延伸：发布、详情与我的发布

2026-12-03。用户认可首页/探索和C「圆环信号」并合并PR #2后，授权按同一规范延伸后续A页面。基线 `7ceaabeb82b0d4c063fdb2db54a06a472b71dd5e`，在 `feature/skills` 保留原历史并快进到该develop基线后开发。

## 实际完成范围

- 公共壳在原 `/publish`、`/listings/:id`、`/profile` 启用同一品牌导航、页脚与C控件；URL与Routes定义不变，影响已先说明并同步CONTRACT。
- 发布页：12栏表单/提示分栏，品牌页头与圆形返回入口；原生类型选择、标题/分类分组、说明通栏、圆形提交、真实保存/禁用/失败反馈。手机单列，保留原字段顺序与标签。
- 详情：真实标题、类型、状态、作者和说明分层；摄影/编程使用已有类别编辑配图，未知类别回退真实类别文字。复用现有listingArtwork，不添加图片字段、上传入口或固定帖子ID映射。作者编辑、上下架、成功/失败与真实评价保留。
- 个人页：公共页头和A的紧凑编号发布列表，自己的下架帖仍可管理；C的互助历史区域保持原实现和原外观，B预约插槽保持原条件和内容。
- 表单错误摘要、字段错误及重试统一纸色/墨黑/橙色层级；锚点滚动为标签与焦点环预留28px，键盘跳转不会贴在屏幕边缘。

没有改首页/探索构图、共享API/数据模型、权限/状态、Mock Worker、B/C业务文件或依赖。C历史卡仍是未实现业务的蓝白占位，不能将本次A视觉延伸宣称为B/C已完成。

## 三页全页截图

| 页面     | 1440px                                                | 1280px                                                | 375px                                                |
| -------- | ----------------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------- |
| 发布     | [全页](a-pages-evidence/screenshots/publish-1440.png) | [全页](a-pages-evidence/screenshots/publish-1280.png) | [全页](a-pages-evidence/screenshots/publish-375.png) |
| 详情     | [全页](a-pages-evidence/screenshots/detail-1440.png)  | [全页](a-pages-evidence/screenshots/detail-1280.png)  | [全页](a-pages-evidence/screenshots/detail-375.png)  |
| 个人中心 | [全页](a-pages-evidence/screenshots/profile-1440.png) | [全页](a-pages-evidence/screenshots/profile-1280.png) | [全页](a-pages-evidence/screenshots/profile-375.png) |

真实截图前后对照：[发布](a-pages-evidence/publish-comparison.png)、[详情](a-pages-evidence/detail-comparison.png)、[个人中心](a-pages-evidence/profile-comparison.png)。对照板只编排浏览器截图，不是效果稿。

关键状态：[手机错误摘要](a-pages-evidence/screenshots/form-errors-375.png)、[编辑与字段焦点](a-pages-evidence/screenshots/edit-375.png)、[下架反馈](a-pages-evidence/screenshots/inactive-375.png)、[求助详情及B插槽](a-pages-evidence/screenshots/need-detail-375.png)、[编辑后未知类别](a-pages-evidence/screenshots/unknown-category-375.png)、[触屏管理下架帖](a-pages-evidence/screenshots/touch-management-320.png)。

## 类型、Lint与格式

`npm run check`，退出0：全量TypeScript、ESLint、Prettier通过，输出见 [check.txt](a-pages-evidence/check.txt)。文档和入库JSON加入后再次检查Lint与格式。日志入库仅统一换行、去除行尾空格，不改写结果。

## 单元测试与构建

原4文件60项测试通过，API/Mock语句覆盖率98.33%，不宣称UI整体覆盖率。生产构建成功，主JS535.55kB；既有Mock体积超过500kB的提示保留，不隐藏或提高阈值。

## Playwright

`npx playwright test --config node_modules/.cache/skillswap-playwright.config.mjs`，Chrome `158.0.8127.89`生产预览，退出0：**71 passed、2 skipped，34.5s**，见 [e2e.txt](a-pages-evidence/e2e.txt)。原69项完整保留，新增4项：320/375三页入口与C区域隔离；错误摘要到字段的键盘焦点且不发POST；取消编辑返焦且API原值不变；320px原生类型选择并Tab/Enter发布need。

初轮新增检查出现两处失败，见 [red.txt](a-pages-evidence/e2e-red.txt)：错误锚点让字段贴顶，已以滚动边距修正并保留原视口断言；另一例在应用渲染前直接fetch，收到静态HTML，已等待真实详情就绪后再读API。这不是绕过Worker或隐藏请求错误，Worker实现没有改动。原CRUD、慢请求、重复提交、失败重试、身份迟到响应、主题/翻转、导航、刷新和深链均继续真实通过。

两个skip仍为待B/C集成的完整offer/need业务闭环，未算作通过，也没有以新视觉替代这些业务验收。

## 真实浏览器与触屏

[browser-check.json](a-pages-evidence/browser-check.json)：发布/详情/个人页各1440、1280、768、375、320，共15组无横向溢出，所有图片加载成功，`pageErrors=[]`；1440/375实测校验焦点、编辑/取消返焦、下架及非作者B插槽。编辑摄影帖为语言内容后，详情立即改为通用类别封面，没有旧图残留。

[touch-check.json](a-pages-evidence/touch-check.json)：375/320的Chrome触屏上下文实际tap原生类型、发布need、取消未保存编辑、下架、管理自己的下架帖、切换身份隔离发布列表，C历史区域仍可见。这是触屏仿真，未声称物理设备测试。

## 范围与开发证据

[source-check.json](a-pages-evidence/source-check.json) 只读对照基线：表单状态/校验/提交/焦点逻辑、已验收Explore函数、详情读取与mutation逻辑、Routes定义逐字一致；B/C、共享API/contracts/session/Mock、Hero/探索/FlipSkill、Worker、素材和依赖无文件变更。仅公共壳主题匹配、Profile展示和CONTRACT影响说明按授权扩展。

Codex协作实际包括限定的表单展示、页面展示两个子任务，主任务处理公共壳、范围说明、真实浏览器与新增测试，独立只读复核10张状态截图。复核后修正A空/加载反馈遗留蓝色与错误链接换行基线，C内部保持原样。不伪装为纯手写或其他组员的业务贡献。

手机编辑时仍保留详情配图，标题自动聚焦到编辑表单；C区域视觉待其模块后续采用同一规范。上述边界不阻塞A业务和B/C独立开发，实际视觉仍交用户审查。

全部原始截图、脚本和失败过程保留本地 `artifacts/creative-edition/a-pages/`。预览：[发布](http://localhost:4189/publish)、[摄影详情](http://localhost:4189/listings/listing-photo)、[个人中心](http://localhost:4189/profile)。本轮提交后创建面向develop的新PR，保留代码和视觉审查，不自动合并。
