# 方案 C「圆环信号」落地记录

2026-12-03，用户在三套控件样板中明确选择C。基于 `022deed` 将所选方向接入现有首页下半与探索页，继续同一个 `feature/ui-redesign → develop` PR #2，不合并。

## 从所选样板到真实页面

[用户选定的样板](scheme-c-evidence/selected-proposal.png) 与 [实际控件及交互状态](scheme-c-evidence/scheme-c-review.png)。

- 主按钮：橙色椭圆、独立黑色圆钮；悬停圆钮转向，按住只缩小圆钮，按钮与文字不跳动。清空使用文字与空心圆形复位标记。
- 输入与选项：弧角输入、圆角原生picker、浅纸色选中行和黑色圆形勾。保留上一轮的原生select渐进增强与回退，不重造键盘行为。
- 详情与翻面：详情文字配圆环箭头，翻面/返回文字配圆形动作标记。海报底栏仍48px，圆标38px，整张卡仍是原大按钮；独立详情入口仍至少44px高。
- 筛选状态、去重、主题映射、类别编辑与业务API沿用原实现。首页Hero、两张海报素材及构图、导航布局、B/C、契约、Mock Worker和依赖不改。

## 真实全页与局部

| 页面 | 1440px                                                 | 1280px                                                 | 375px                                                 |
| ---- | ------------------------------------------------------ | ------------------------------------------------------ | ----------------------------------------------------- |
| 首页 | [全页](scheme-c-evidence/screenshots/home-1440.png)    | [全页](scheme-c-evidence/screenshots/home-1280.png)    | [全页](scheme-c-evidence/screenshots/home-375.png)    |
| 探索 | [全页](scheme-c-evidence/screenshots/explore-1440.png) | [全页](scheme-c-evidence/screenshots/explore-1280.png) | [全页](scheme-c-evidence/screenshots/explore-375.png) |

局部：[默认](scheme-c-evidence/screenshots/toolbar-default-1440.png)、[悬停](scheme-c-evidence/screenshots/toolbar-hover-1440.png)、[按住](scheme-c-evidence/screenshots/toolbar-pressed-1440.png)、[下拉展开](scheme-c-evidence/screenshots/picker-open-1440.png)、[手机应用状态](scheme-c-evidence/screenshots/applied-375.png)、[手机背面](scheme-c-evidence/screenshots/back-home-375.png)、[翻转中途圆形详情](scheme-c-evidence/screenshots/flip-mid-circle-375.png)。

## 类型、Lint与格式

执行 `npm run check`，退出0，全量TypeScript、ESLint及Prettier通过，见 [check.txt](scheme-c-evidence/check.txt)。

## 单元测试与构建

原4文件60项单元测试通过；98.33%覆盖率仍只针对原配置的API/Mock。生产构建成功，主JS530.09kB，保留既有超过500kB提示，无阈值调整或隐藏。

## Playwright

执行 `npx playwright test --config node_modules/.cache/skillswap-playwright.config.mjs`，本机Chrome `158.0.8127.89`，退出0：**67 passed、2 skipped，41.4s**，见 [e2e.txt](scheme-c-evidence/e2e.txt)。原68项完整保留，新增1项实际持续按压测试，覆盖1440/375、应用/发布、常规/减少动态共8组；同时确认鼠标松开后的真实筛选或发布导航。

新增测试首次准确发现reduced-motion下按住仍缩圆：active规则的`:not(:disabled)`提高了优先级。修正后保留同一断言通过。实际失败记录见 [red.txt](scheme-c-evidence/reduced-motion-red.txt)，最终完整绿色记录在e2e.txt；未删除或放宽测试。两个原有skip仍为待B/C集成的业务闭环。

## 实际浏览器与触屏检查

- 两页1440/1280/768/375/320共10组，无横向溢出、图片成功加载、`pageErrors=[]`；真实下拉、选中、待应用/应用、清空及演示身份选项通过，见 [browser-check.json](scheme-c-evidence/browser-check.json)。
- 375/320实际触屏仿真tap下拉、选择need、应用、清空和双向翻转通过，见 [touch-check.json](scheme-c-evidence/touch-check.json)。这是Chrome触屏仿真，不是物理设备或其他浏览器测试。
- 375/320的首页和探索背面，种子说明可完整显示。375长说明经现有API临时更新后，首页可见高度71px、全文660px，探索可见106px，均实际滚轮滚到下方；没有修改seed。翻转110ms时圆形详情入口圆心命中正确，并实际点圆心进入原详情，见 [extra-check.json](scheme-c-evidence/extra-check.json)。

本轮手机发布按钮文字曾贴近圆弧边缘，实拍后补回内边距；手机背面微调内间距，保留卡高并为圆标和说明留空间。独立审阅实际比较C样板及10张新截图，未发现继续修改的明显问题；用户对落地页面的视觉审查仍保留。

Codex协作真实分为主控件与浏览器验证、限定的翻面CSS子任务、独立只读截图复核。全部过程留在本地 `artifacts/creative-edition/scheme-c/`，仓库只保存关键证据。入库日志仅统一换行及行尾空格，不改写命令与结果。

预览：[首页](http://localhost:4189/)、[探索](http://localhost:4189/explore)。三方案样板4192保留为选择记录，真实页面以4189为准。
