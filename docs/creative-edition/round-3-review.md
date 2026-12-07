# Creative Edition / 第三轮定向精修验收材料

> **历史轮次记录，非当前交付状态。** 本文保留该轮次当时的时间、检查结果、审阅和未提交等事实，不回写为后续状态。当前授权、主题恢复、最终验证与提交/PR 状态见 [最终交付说明](final-delivery.md)。

2026-12-03。第二轮方向已获基本认可；第三轮完成本地精修，等待最终视觉验收。分支 `feature/ui-redesign`，HEAD 仍为 `f41589f`，保留未提交工作区，未合并 develop，未提交/推送/创建 PR。

## 移动端导航

保留桌面品牌与导航，小屏≤760px 改为常显3+2两行规则线网格；品牌与身份选择在首行。375/320 的五个入口与身份控件至少44px，可用原生Tab、Shift+Tab、Enter及触屏操作。没有隐藏菜单、焦点陷阱或新导航功能；非Creative页面也使用相同小屏布局，详情返回后入口仍可达。

## 探索页信息架构

删除重复 THE INDEX。最多两条实卡承担速览，优先包含当前筛选结果中的供给与求助；同类型时按返回顺序补足。其余记录才进入“继续浏览”紧凑列表，保留题名、说明、分类、作者、上下架文字及独立详情链接。不是算法推荐或最新排名，没有为缺少另一类型而从未过滤数据补记录。

同一ID只出现一次；0/1/2/多条、只有offer、只有need、组合筛选都依真实API结果排布。默认两条种子只有两张实卡，没有空的更多区。已有发布、编辑、上下架、异常和身份行为保留，紧凑记录继续使用具名article，原A测试不因换布局而失去操作入口。

## 当前内容与视觉适配

具象配图只在当前类别与题名明确匹配时使用：摄影配原相机，编程配原电脑实拍。题名不会替未知类别强选照片；组合/未知类别或不明确的题名回退到品牌纸纹、类别字样与既有双斜线。分类每次由当前字段计算，不按ID保留旧主题；真实编辑“摄影→语言/英语口语”后原ID不变、旧相机和FOCUS文案消失，详情与翻转继续可用。

这是一套保守前端展示规则，不是理解所有自由文本的语义模型；不明确时可使用通用封面。长题名保留完整语义名称，卡面最多两行；长类别在caption/卡底/背面保留，装饰大类别字允许两行省略。

首页Hero构图、Anton字体、橙黑白、现有拼贴素材和翻转机制保留。仅把下方实卡改为350px的字样封面，减少相机/代码照片的重复；探索仍保留已通过的图像卡。不增加图片资产、装饰功能或业务字段。清理卡内技术术语与重复标签，把“编辑配图”说明移到卡底，给长标题留出空间。

## Mock Worker 定位与修复

完整诊断及旧红/新绿证据（本地归档：`artifacts/creative-edition/round-3/diagnostics/diagnosis.md`）。定位的是MSW 2.15.0最后客户端离开时自动注销registration，与下一文档取得该registration后更新之间的生命周期冲突；没有把Not found直接解释为文件404。

| 区分项         | 实际证据                                                                                                                                                      |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 文件与HTTP缓存 | 旧实现的脚本仍HTTP200、9666字节，失效的是registration；新实现在缓存禁用/启用两种模式都通过真正goto/reload和API JSON断言。                                     |
| Worker生命周期 | 发送真实CLIENT_CLOSED消息触发最后客户端清理，旧实现注册消失、同一registration三次update失败；修复后同一测试三次成功、注册保留。未用手工unregister冒充原路径。 |
| 预览环境       | 旧红/新绿先在隔离Vite dev验证，最终四项专项又随全量测试在重新构建的生产preview验证通过；不是只换端口避开问题。                                                |
| 实际代码       | 修改公共browser.ts的Worker URL，并增加保留空闲registration的同版稳定副本。handlers、API、数据规则与B/C业务代码未改；没有新增pageerror过滤或吞异常处理。       |

官方生成的 `public/mockServiceWorker.js` 保留且与安装包哈希一致。新 `public/skillswapMockServiceWorker.js` 保留MIT、上游出处、协议及完整性警告；唯一行为差异是CLIENT_CLOSED清理客户端后不自注销。空闲请求仍bypass，下次启动重新激活Mock。升级MSW时需对照上游同步此副本并运行专项，这是明确的维护成本，不称为升级依赖后自动解决。

专项还验证旧官方注册迁移到新URL、直接访问详情、深层预约路由、再次刷新，以及SPA保留内存数据/整页刷新恢复种子。自然竞态原本偶发；受控回归稳定验证注销路径，不宣称原自然竞态每次都能复现。

## 实际工程检查

最终运行 `npm run check`，退出0：类型、ESLint、Prettier、Vitest覆盖率及生产构建全部通过。原始输出（本地归档：`artifacts/creative-edition/round-3/check.log`）。

- Vitest：4文件，**60 passed**；新增9个当前字段配图适配场景。
- 原配置API/Mock覆盖率98.33%，不是整套UI覆盖率。
- 构建保留约526kB主chunk的既有体积警告，没有修改阈值隐藏。
- 新Worker保持上游格式，作为vendor脚本与原Worker同类排除自动格式化；运行时、业务源码、测试仍检查。

## 实际Playwright回归

`npx playwright test --config node_modules/.cache/skillswap-playwright.config.mjs`，本机Chrome `158.0.8127.89`，生产preview，退出0：**58 passed、2 skipped，31.3s**。原始输出（本地归档：`artifacts/creative-edition/round-3/e2e.log`）。

包含原17项A、14项Creative、10项公共冒烟，以及新增10项导航、3项动态内容、4项Worker生命周期；2项skip仍是待B/C集成的完整流程，不算通过。保留原业务断言；原“重复索引”断言因明确取消该区域改为无更多区/每条只出现一次。

已真实验证鼠标翻面、Enter/Space往返、375触屏tap、reduced-motion取消过渡并保留内容/详情。导航含375/320双主题布局、热区/边界、原生键盘跨路由及触屏详情回退；Worker冷暖、整页刷新、深链、API和旧注册迁移没有使用SPA-only规避。

## 截图与验收索引

打开完整验收页（本地归档：`artifacts/creative-edition/round-3/review.html`）。五宽度首页/探索共十张基线截图，另有多类别/长内容、导航和翻转状态。截图脚本使用真正full-document goto进入页面；所有图片和Anton加载成功，无横向溢出，`pageErrors=[]`。

| 宽度 | 首页                                                                             | 探索                                                                                |
| ---- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 1440 | 全页（本地归档：`artifacts/creative-edition/round-3/screenshots/home-1440.png`） | 全页（本地归档：`artifacts/creative-edition/round-3/screenshots/explore-1440.png`） |
| 1280 | 全页（本地归档：`artifacts/creative-edition/round-3/screenshots/home-1280.png`） | 全页（本地归档：`artifacts/creative-edition/round-3/screenshots/explore-1280.png`） |
| 768  | 全页（本地归档：`artifacts/creative-edition/round-3/screenshots/home-768.png`）  | 全页（本地归档：`artifacts/creative-edition/round-3/screenshots/explore-768.png`）  |
| 375  | 全页（本地归档：`artifacts/creative-edition/round-3/screenshots/home-375.png`）  | 全页（本地归档：`artifacts/creative-edition/round-3/screenshots/explore-375.png`）  |
| 320  | 全页（本地归档：`artifacts/creative-edition/round-3/screenshots/home-320.png`）  | 全页（本地归档：`artifacts/creative-edition/round-3/screenshots/explore-320.png`）  |

375导航（本地归档：`artifacts/creative-edition/round-3/screenshots/navigation-375.png`）、320导航（本地归档：`artifacts/creative-edition/round-3/screenshots/navigation-320.png`）、新增四条后的排布（本地归档：`artifacts/creative-edition/round-3/screenshots/additional-records-1440.png`）、通用类别（本地归档：`artifacts/creative-edition/round-3/screenshots/generic-covers-375.png`）、长类别（本地归档：`artifacts/creative-edition/round-3/screenshots/long-category-320.png`）。

卡片正面（本地归档：`artifacts/creative-edition/round-3/screenshots/photo-front.png`）、实际3D中间态（本地归档：`artifacts/creative-edition/round-3/screenshots/photo-flip-mid.png`）、背面（本地归档：`artifacts/creative-edition/round-3/screenshots/photo-back.png`）、通用卡键盘背面（本地归档：`artifacts/creative-edition/round-3/screenshots/generic-keyboard-back.png`）、reduced-motion（本地归档：`artifacts/creative-edition/round-3/screenshots/generic-reduced-motion.png`）、触屏背面（本地归档：`artifacts/creative-edition/round-3/screenshots/touch-back.png`）。

多类别图片中的额外四条是通过现有Mock API创建的临时验收记录，不加入seed，不伪装生产内容；原始输入、API返回和23个截图场景记录见 browser-check.json（本地归档：`artifacts/creative-edition/round-3/screenshots/browser-check.json`）。手机是Chrome触屏仿真，非物理设备实测。

## 当前边界与剩余事项

当前样板及其动态数据适配已验证，可提交最终视觉审阅；不等于用户已批准第三轮外观，也不宣称课程产品已交付。B/C完整业务闭环仍是既有skip；未在本轮补业务。字体、图片和Hero不再重做；没有新增支付、聊天、推荐、评价数据或审批。后续若升级MSW，需要维护稳定Worker副本。保留当前本地未提交工作区与4189预览，不合并develop。
