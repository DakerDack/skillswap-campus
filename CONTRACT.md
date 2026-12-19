# SkillSwap Campus / 公共契约 v1

**状态：公共契约已确定，A/B/C 已集成并上线。** 核查时 main 为 `e1d9a3c`，正式站点为 [Cloudflare Pages](https://skillswap-campus-d8x.pages.dev)，版本与各轮实际验证见 [12 月 8 日记录](docs/PRODUCTION_ACCEPTANCE_2026-12-08.md)。部署由用户本人负责，C 维护测试/CI 与线上验证，工程收尾见 [当前任务](docs/INTEGRATION_READINESS.md)。本轮仅同步状态入口；产品范围以 V1.1 为准，实体、API、状态、权限及下文公共规则均不变。变更签名时同步本文件、类型、Mock 和受影响测试，无需签字审批。

## 账号模式扩展

下文的 MSW、演示身份头和刷新重置只适用于课程模式。账号构建保留已有业务签名、请求字段和状态规则，新增以下约定。

- 新增页面 `/login`、`/register`、`/recover`、`/change`。首页、探索和上架详情公开。个人中心、发布、预约、改密需要登录，登录后仅回到站内允许的页面。
- 账号模式的公开 UserId 是规范化用户名，不含邮箱或密钥。未登录时客户端身份为空串。服务端只认会话 Cookie，忽略 X-Demo-User。业务请求与账号写入携带 X-Account（用户名经 encodeURIComponent，游客为 `-`）检测跨标签页身份错位。失效返回 401，客户端重新获取会话。业务接口保持原有 ApiResult。
- 账号端点位于 `/api/auth`。GET session 返回 `{ name: string | null }`。POST login、register 接收 name 和 password，recover 另传 proof（恢复码），change 传 proof（原密码）和 password（新密码）。成功返回 name，注册、改密和恢复还返回只显示一次的 recovery。POST logout 清除当前会话，返回空身份。错误使用原有失败信封，限流状态为 429。
- 账号版通过 `migrations/0002_examples.sql` 增量导入 60 条示例帖（原 20 条及新增 40 条），不迁移虚构用户、预约或评价。保留含空格的 `SkillSwap 示例` 作为不可注册的展示标识。真实帖优先，示例只读，预约返回 INVALID_STATE。详情的同类发布入口只预选类型和分类。预约仅参与双方可读，未登录用户不能写业务数据。下架帖子评价只允许作者及相关预约参与者读取。服务端校验与 D1 存储见[运行说明](docs/ACCOUNTS.md)。

## 范围与角色

- 仅 User、Listing（offer/need）、Booking、Review；无真实支付、聊天、仲裁、推荐算法或强制双向交换。
- 两个虚构身份 demo-a、demo-b，通过 useSession() 共享，useApi() 获取当前身份的客户端。身份切换不是注册登录或安全认证。
- API 使用 X-Demo-User，由 createApi(getActorId) 在请求时读取。Mock 仅接受已知身份，请求体不得冒认 owner/author。未来真实服务须由服务端会话决定身份，不能信任此头。
- senderId 是申请者，receiverId 是帖子作者。offer：provider=receiver、consumer=sender；need：provider=sender、consumer=receiver。创建时保存 providerId、consumerId，避免各模块反向推断。
- 帖子的 kind、ownerId 创建后不变。作者可编辑文字、分类或上下架；下架不改变已有预约。

## 数据与公共客户端

实体和 SkillSwapApi 完整签名在 src/shared/contracts/index.ts。所有方法异步返回 ApiResult<T>：成功 { ok: true, data }；失败 { ok: false, error: { code, message } }。列表返回数组，不增加分页。

| 方法                         | HTTP /api 路径              | 返回      |
| ---------------------------- | --------------------------- | --------- |
| listListings(filters?)       | GET /listings               | Listing[] |
| getListing(id)               | GET /listings/:id           | Listing   |
| createListing(input)         | POST /listings              | Listing   |
| updateListing(id, input)     | PATCH /listings/:id         | Listing   |
| createBooking(input)         | POST /bookings              | Booking   |
| respondBooking(id, decision) | POST /bookings/:id/respond  | Booking   |
| cancelBooking(id)            | POST /bookings/:id/cancel   | Booking   |
| listMyBookings({ status }?)  | GET /bookings               | Booking[] |
| getBooking(id)               | GET /bookings/:id           | Booking   |
| completeBooking(id)          | POST /bookings/:id/complete | Booking   |
| createReview(input)          | POST /reviews               | Review    |
| listReviews(listingId)       | GET /reviews?listingId=...  | Review[]  |

ListingFilters 支持 kind、category（精确）、query（标题/描述包含，忽略大小写）、ownerId。默认只返回上架帖子；ownerId 等于当前身份时包含自己的下架帖子。下架详情仅作者可访问。category 为非空文本，不增加分类字典。

2026-12-11 用户授权扩展技能覆盖：预置供需增加到 10 类、20 条，每类各一条 offer/need，保留原摄影/编程 ID、预约和评价。此共享种子变化影响 A/B/C 列表读取与测试计数，不改变身份、角色或订单规则。发布、编辑及探索以原生选择器提供常用分类，选择“自定义分类”后仍可输入任意非空分类；选项仅用于统一常见命名，不是 API 枚举、层级分类或新的校验限制。分类仍按完整文本精确筛选。

探索交互补充：`/explore` 的 `kind`、`category`、`q` 查询参数分别映射到既有 ListingFilters.kind/category/query，供直接打开、刷新及浏览器前后退使用；非法 kind 忽略。输入草稿仅在“应用筛选”后更新地址和结果。进入详情时以路由 state 保存来源，当前标签页的 UI 内存保存列表位置和入口焦点；详情“返回探索”及浏览器后退恢复该来源。此记录不持久化帖子或身份，整页刷新仍恢复 Mock 种子。共享 FlipSkill 仅增加可选详情 Link 的 id/state/onClick 展示参数，首页不传这些参数；图片主题和列表缩略图依据当前类别与标题计算，未知或不匹配内容回退通用封面。没有新增图片字段、API、公共路由或 B/C 调用要求。

文字去掉首尾空白；title/category/description 和评价 comment 不得为空；rating 为 1–5 整数。预约 message 可为空。非法类型、未知/不可变字段和非法 JSON 返回 INVALID_INPUT。普通网络异常、非 JSON/不符合信封的响应由客户端转换为 NETWORK_ERROR，不直接抛给页面。

| 错误码        | HTTP       | 场景                                   |
| ------------- | ---------- | -------------------------------------- |
| INVALID_INPUT | 400        | 类型、空白、评分、时区、日期或决策非法 |
| FORBIDDEN     | 403        | 未知演示身份、越权、申请自己的帖子     |
| NOT_FOUND     | 404        | 资源不存在                             |
| CONFLICT      | 409        | 重复有效预约、时段冲突、重复评价       |
| INVALID_STATE | 409        | 非法状态转换、下架帖子不能新约         |
| NETWORK_ERROR | 客户端产生 | 网络、响应解析或信封错误               |

## 时间与状态

V1.1 硬约束是每次 60 分钟、接受时检查同一提供者冲突。以下是填补歧义的公共实现约定：

- scheduledAt 为有效的带 Z 或 ±HH:mm 时区的日期时间，新申请必须在未来，存储为 UTC ISO；展示按浏览器本地时区。没有改期 API，需要取消后重约。
- 服务区间 [start, start+60min)；端点相邻不冲突。接受时只与同一 provider 的其他 ACCEPTED 预约比较，不增加需求者冲突规则。
- 同一 sender、listing、UTC 开始时刻有 PENDING/ACCEPTED 时，不得重复申请，返回 CONFLICT；终态后可重新申请。
- PENDING → ACCEPTED / REJECTED / CANCELLED；仅 receiver 接受或拒绝；PENDING 仅 sender 能取消。
- ACCEPTED → COMPLETED / CANCELLED；双方可取消；只有 consumer 可完成。不增加必须等到结束时刻的演示等待。
- COMPLETED/REJECTED/CANCELLED 为终态，不可再次转换。仅 COMPLETED 的 consumer 可评价，每预约至多一条，authorId 从身份生成。
- listMyBookings 和 getBooking 仅返回本人参与的预约。评价可按 listingId 公开浏览。

## Mock 与独立数据

浏览器和 Node 测试共用 MSW handlers；应用渲染前等待 worker 启动。开发、生产预览均默认启用 Mock。静态站须 HTTPS（localhost 可 HTTP），不能让 /api 请求泄漏到真实网络。

数据仅存在**当前标签页的 JavaScript 内存**：同页切换身份共享；刷新恢复种子；不同标签页、浏览器、设备互不共享。没有数据库、localStorage、多设备同步。测试每例创建/重置独立 store，不依赖运行顺序。固定 ID 和成员用法见 src/shared/api/README.md。

## 页面接缝与归属

- A：src/features/listings/**，ExplorePage、PublishPage、ListingDetailPage、MyListingsPanel。
- B：src/features/booking/**，BookingRequest（listingId prop）、BookingActions（bookingId、onChanged props）。接受/拒绝/取消成功后调用 onChanged()，通知父详情重新读取数据。
- C：src/features/fulfillment/**，BookingsPage、BookingDetailPage、BookingHistoryPanel。
- `/explore?scene=study|creative|practice|life` 在已应用的 `kind`、`category`、`q` 查询结果中按分类取子集。缺省或未知值显示全部匹配结果。自定义分类可在全部场景查找。场景不作为 API 参数，也不写进帖子。
- `/bookings?task=reply|confirm|review` 由公共壳复用 C 的预约读取逻辑。待回应取 PENDING 的 receiver，待确认取 ACCEPTED 的 consumer，待评价取 COMPLETED 的 consumer 且成功读取评价后未找到本预约的记录。读取失败展示重试。缺省或未知值仍打开 C 原预约列表。所有操作仍经原详情页执行。
- 上述参数仅保存视图。详情中“返回预约列表”打开全部预约，浏览器后退回原视图。按需加载页面及预约插槽，仍先启动 Worker。资源失败保留导航，刷新会恢复初始演示数据。
- 浏览器端的共享 API 在 Mock 启动后为当前文档启用请求。整页离开时同步取消旧文档请求，防止延迟到达的响应或分包继续请求已停用的 Mock。从浏览器前进后退缓存恢复时先重连 Worker。站内切换不取消文档，接口、身份、权限与数据存储边界保持不变。
- /listings/:id：公共路由把 B 的 BookingRequest 注入 A 的 ListingDetailPage.bookingRequest 插槽。
- /bookings/:id：公共路由通过 bookingActions(onChanged) 渲染函数注入 B 的 BookingActions。C 已将自身 reload 函数传入插槽；B mutation 成功调用后，C 重新读取预约，避免父详情停留在旧状态；失败不调用成功回调。正式集成测试覆盖接受、拒绝、取消后的状态同步及冲突失败后保留原状态。
- /profile：公共壳组合 A 的 MyListingsPanel 与 C 的 BookingHistoryPanel。首页、导航、404、身份与公共外观由公共壳负责。
- 各人直接编辑现成入口和测试，不需改 App.tsx 注册路由；组件不建立独立的业务“数据库”。

## 分支

main 保存验证过的稳定可演示版本，develop 日常集成。A=feature/skills，B=feature/matching，C=feature/fulfillment。继续开发前同步 develop；可快进时快进，已有独立提交时正常合并并保留历史，不覆盖成员成果。

以下 Creative 各节保留当时的授权范围与维护决策，其中的“占位”“等待审阅”和局部主题范围属于历史阶段。当前页面采用范围以 [UI 约定](docs/UI_GUIDELINES.md) 为准，不据此重做已验收设计或更改业务契约。

## Creative Edition 第一轮视觉样板

feature/ui-redesign 仅预览首页与探索页：公共壳按这两个现有路径局部启用视觉主题，首页替换展示组件，探索继续调用原 Listing API。路由路径、共享类型、状态、权限、身份与 B/C 插槽不变，不修改 B/C 文件。详情、发布、个人页的整体视觉升级须等待用户审阅本轮真实截图后再开展。

## Creative Edition 第三轮运行时修正

用户授权修复连续整页刷新时的 Mock Worker 生命周期异常。浏览器启动使用 `/skillswapMockServiceWorker.js`，该文件以锁定的 MSW 2.15.0 官方 MIT 脚本为基础，仅保留空闲 registration，避免最后客户端离开时自注销与下一文档更新冲突；空闲请求仍 bypass，激活后仍使用相同 handlers。原生成的 `/mockServiceWorker.js` 保留。升级 MSW 时须对照上游同步稳定副本，不能只重新生成原文件。

此调整影响 A/B/C 共用的浏览器 Mock 启动与刷新，未改变 API、实体、权限、业务状态或标签页内存数据规则。所有模块继续从原 useApi/useSession 获取数据；不会因保留 registration 而持久化帖子或预约。小屏公共导航只调整布局，全部现有路由及插槽不变。

## 静态资源加载边界

2026-12-10 运行时收尾：稳定 Worker 在 fetch 入口仅处理同源 `/api` 和 `/api/` 子路径，图片、字体及其他静态资源直接使用浏览器原生加载与取消，不再经过 MSW 透传及响应流复制。此边界影响 A/B/C 的公共资源加载；API、handlers、身份、状态、权限、标签页内存及刷新恢复种子的规则不变。空闲 registration 保留和旧 Worker 迁移继续受原回归保护；升级 MSW 时须同时重跑静态资源边界与生命周期测试。

## 已验收 Creative 规范向 A 页面延伸

PR #2 已按用户授权合并，C「圆环信号」是当前已验收的控件方向。本次用户授权延伸到发布、帖子详情和个人页的A发布管理。公共壳在原有 `/publish`、`/listings/:id`、`/profile` 路径启用同一品牌导航、页脚、容器与原生选项外观；首页与探索的已验收构图保持。公共URL、API、实体、权限、状态及插槽签名均不变。

A 只调整发布/编辑表单、详情和自己的发布列表展示。B 的 `bookingRequest` 与 C 的 `BookingHistoryPanel` 原样组合，不修改其业务文件或内部行为，不将其占位界面宣称为业务已完成；共享身份、刷新重置和Mock规则保持。B/C仍可按原任务书独立开发，不依赖本轮视觉工作。

## 预约路径的公共视觉壳接入

用户授权 A 完成公共壳与共享视觉层接入。公共 App 在现有 `/bookings`、`/bookings/:id` 路径启用相同的 `creative-preview` 主题：品牌导航、纸色背景、容器、页脚、焦点及原生下拉的渐进增强随之生效；预约主容器增加桌面 32px、手机 24px 的上下内边距，避免内容紧贴导航。未知路径仍保留原 404 外观。不改变 URL、Routes 定义、身份、API、状态、权限或 `bookingActions(onChanged)` 插槽。

本次不修改 B/C 模块，也不通过其私有类名覆盖按钮、表单、卡片或状态逻辑。B/C 可以在自己的模块显式采用现有圆环控件和 `CreativeFeedback`；整页只由公共壳拥有一个主题根节点。预约列表、详情、履约评价内部的视觉与业务完成情况分别验收，不能因公共主题启用而宣称其已完成。
