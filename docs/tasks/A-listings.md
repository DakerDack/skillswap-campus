# A / 技能供需发布与探索

**分支：** `feature/skills`。**业务归属：** `src/features/listings/**`。

模块与公共视觉已集成，继续开发先同步 develop。当前收尾见 [交付准备](../INTEGRATION_READINESS.md)，实际提交、验证、协作案例及个人报告可引用的材料见 [A 证据索引](../development/A-contribution-evidence.md)。以下功能与接口仍是本模块的维护和回归要求。

目标是完成 offer/need 帖子的发布、编辑、上下架、浏览、筛选和详情。两条流程共用同一 Listing 模型，不增加推荐算法、支付或聊天。可以独立开工；不需要等待 B 的预约界面或 C 的履约界面。

## 输入与现成公共基础

- 先读 [公共契约](../../CONTRACT.md)、`src/shared/contracts/index.ts`、`src/shared/api/README.md`。
- 通过 `useApi()` 获取异步客户端；通过 `useSession().activeUserId` 识别当前演示用户。账号切换由公共壳提供，不创建模块自己的身份状态。
- 使用 `listListings(filters?)`、`getListing(id)`、`createListing(input)`、`updateListing(id, input)`；详情评价使用 `listReviews(listingId)` 只读展示。
- 类型使用 `Listing`、`ListingFilters`、`CreateListingInput`、`UpdateListingInput`、`ApiResult<T>`，完整签名以共享类型为准。
- Mock 预置 `listing-photo`（offer，作者 demo-a）和 `listing-python`（need，作者 demo-b）。发布和编辑通过 API 操作同一个标签页内存仓库；刷新恢复种子，不代表多设备持久化。

## 输出与页面接缝

保留 `src/features/listings/index.tsx` 的具名导出，内部可拆出本目录内的组件和辅助函数：

| 导出                                    | 入口与职责                                                                                                      |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `ExplorePage`                           | `/explore`：列表、offer/need、分类和关键词筛选                                                                  |
| `PublishPage`                           | `/publish`：创建 offer/need，字段校验和提交反馈                                                                 |
| `ListingDetailPage({ bookingRequest })` | `/listings/:id`：用 `useParams()` 取 `id`，读取详情；显示作者自己的编辑和上下架入口，并保留公共壳传入的预约插槽 |
| `MyListingsPanel`                       | `/profile`：查询 `ownerId=activeUserId`，包括自己的下架帖子                                                     |

`bookingRequest` 是 `ReactNode`，由公共路由注入 B 的 `BookingRequest`；A 不导入 B 的内部文件，也不实现预约申请。各入口已注册，不需要修改 `src/app/App.tsx`。

## 功能与边界

- 标题、分类、描述去除首尾空白后不能为空；用 `kind` 区分 offer/need。不要在页面补传 ownerId，作者由 API 当前身份产生。
- 仅作者可编辑文字、分类和 active；kind、ownerId 不可编辑。下架只停止新预约，不删除已有预约。
- 默认探索只展示上架帖子；自己的发布管理包含下架帖子。公开详情遇到下架或不存在资源时按 API 结果反馈。
- 独立呈现 loading、空列表、找不到、无权限和网络失败；提交期间防止重复操作，失败保留用户已填内容并可重试。
- 切换账号或筛选条件后重新读取数据，避免旧请求结果覆盖当前账号/筛选结果。

## 文件归属与跨模块责任

直接修改本 feature 及新增的本模块测试（例如 `src/features/listings/*.test.ts`、`e2e/listings.spec.ts`）。共享类型、API、Mock、公共路由和其他成员目录由公共基线提供，不复制成自己的实现。

A 后续维护 UI 规范和公共组件。本次已直接提供公共壳、导航和基础外观，B/C 可以按现有约定开工，不等 A 先交设计系统。确需改公共样式或组件时，在群里说明受影响位置并同步相关成员；不强制新增组件库。

## 验收条件

- 新建 offer 和 need 后均可在探索及自己的发布中找到；筛选、详情、编辑与上下架结果由真实 API 数据驱动。
- 本人可编辑，他人不可编辑；自己的下架帖子在管理区可见，其他用户不能新约。
- 空白输入、空结果、API 错误、账号切换和重复点击有明确反馈；桌面和窄屏均可完成操作。
- 对本模块新增的输入/筛选/交互逻辑补单元测试；浏览器测试实际发布、搜索、编辑并断言数据变化及权限反馈，不只断言按钮存在。
- 提交前运行公共检查命令和本模块浏览器测试，保留真实结果。完整流程 A/B 的最终集成验收与本模块独立验收分别记录。
