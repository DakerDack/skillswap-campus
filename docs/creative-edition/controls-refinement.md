# PR #2 控件与操作反馈精修

> 后续选择：用户在三套控件方案中选择C「圆环信号」。最新实际页面、按压与减少动态回归见 [方案C落地记录](scheme-c.md)；本文保留选择前的控件精修快照。

2026-12-03，基于 `3168514` 继续精修首页下半与探索页，回应按钮与选项设计过素、点击反馈不足的问题。保留首页Hero、现有版式和业务范围，仍更新原 `feature/ui-redesign → develop` PR #2，不合并。

## 具体变化

- 应用筛选：文字操作面与独立橙色动作区组合；默认黑色，悬停橙黑反转，按下实体回落并收起底层。发布入口用橙色主面；清空使用开放底边和旋转复位标记，主次明确。
- 供需与演示身份下拉：在支持的浏览器中使用纸色菜单、橙色选中态、勾选标记、悬停反色及展开箭头。保留原生select/option与键盘行为，不重造combobox或加入依赖。
- 筛选反馈：编辑草稿显示“条件待应用”，标签和结果继续对应已应用条件；提交后显示“筛选已应用”及真实条件；清空恢复全部供需。该提示只表示筛选条件提交，不宣称API成功；原加载、空态、错误与重试保留。没有延迟计时器或模拟加载。
- 翻面入口：正反面增加同体系动作签“翻面了解/返回正面”，悬停、焦点和按下反馈；实际交互仍是原整张卡片按钮，未嵌套按钮或缩小热区。
- 主海报、首页流程及更多供需的详情链接统一动作面与橙色箭头区；保留上一轮3D中间帧的独立层叠修正。
- reduced-motion取消新增位移、旋转过渡与箭头动画；保留状态颜色和清楚的焦点。

下拉按 [Chrome 官方方案](https://developer.chrome.com/blog/a-customizable-select) 与 [MDN 说明](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Customizable_select) 使用 `@supports (appearance: base-select)` 渐进增强。这是仍有浏览器兼容限制的能力；不支持时使用原生菜单，本机还实际强制回退并验证键盘筛选，未声称在所有浏览器完成视觉测试。

## 真实截图

- [按钮与工具栏前后对照、默认/悬停/按下](controls-evidence/controls-before-after.png)
- [选项展开、待应用/已应用和翻面动作签](controls-evidence/options-and-feedback.png)

| 页面 | 1440px                                                 | 1280px                                                 | 375px                                                 |
| ---- | ------------------------------------------------------ | ------------------------------------------------------ | ----------------------------------------------------- |
| 首页 | [全页](controls-evidence/screenshots/home-1440.png)    | [全页](controls-evidence/screenshots/home-1280.png)    | [全页](controls-evidence/screenshots/home-375.png)    |
| 探索 | [全页](controls-evidence/screenshots/explore-1440.png) | [全页](controls-evidence/screenshots/explore-1280.png) | [全页](controls-evidence/screenshots/explore-375.png) |

局部：[桌面展开](controls-evidence/screenshots/picker-open-1440.png)、[手机展开](controls-evidence/screenshots/picker-open-375.png)、[待应用](controls-evidence/screenshots/pending-375.png)、[已应用](controls-evidence/screenshots/applied-375.png)、[翻面提示](controls-evidence/screenshots/flip-cue-hover-1440.png)、[手机背面](controls-evidence/screenshots/flip-cue-back-375.png)、[详情悬停](controls-evidence/screenshots/detail-hover-1440.png)。截图来自真实生产预览；对照板仅排布真实截图，不是效果稿。

## 类型、Lint与格式

`npm run check` 退出0，全量TypeScript、ESLint与Prettier通过。原始输出见 [check.txt](controls-evidence/check.txt)，入库仅统一换行和去除行尾空格。

## 单元测试

原4文件、60测试通过。98.33%语句覆盖率仍仅指原API/Mock配置范围，不是UI覆盖率。

## 生产构建

构建成功，主JS为530.09kB，保留原超过500kB提示，未调高阈值或隐藏警告。没有增加依赖、素材或业务接口。

## Playwright

`npx playwright test --config node_modules/.cache/skillswap-playwright.config.mjs`，本机Chrome `158.0.8127.89` 生产预览，退出0：**66 passed、2 skipped，34.1s**。输出见 [e2e.txt](controls-evidence/e2e.txt)。原66项测试完整保留，新增2项验证真实下拉/取消/应用/清空/Enter、原生回退及reduced-motion。原配置、断言与阈值未删除或放宽，2个既有skip仍为待B/C集成的完整闭环。

真实实拍脚本还覆盖1440/1280/768/375/320两页，10组无横向溢出、图片成功加载，`pageErrors=[]`；在1440/375实际点击选项、观察旧结果保留并应用为1条；实际点击演示身份选项，见 [browser-check.json](controls-evidence/browser-check.json)。

375/320的Chrome触屏上下文实际tap下拉、选择need、应用、清空和双向翻面均通过，见 [touch-check.json](controls-evidence/touch-check.json)。这不是物理手机测试。

## 范围与审查记录

本轮源码仅涉及 `creative.css`、探索展示JSX/CSS、FlipSkill动作提示JSX/CSS及新增测试。首页Hero文件、App路由、B/C、公共契约/API、Mock/Worker、素材和依赖与基线无差异。没有改类别映射、帖子去重、权限与状态规则。

Codex协作实际分为主任务控件/浏览器验证、限定子任务翻面提示和独立只读审查；审查实际查看8张状态截图，未发现阻塞问题。这不是用户最终视觉认可。原始截图和过程日志保留本地 `artifacts/creative-edition/controls-refinement/`，PR只保存关键材料。

当前预览仍为本机 `http://localhost:4189/` 与 `/explore`，刷新后加载最新构建。最终视觉验收待用户审查，不自动合并。
