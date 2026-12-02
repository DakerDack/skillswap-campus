# A / 技能供需模块
**业务归属：** `src/features/listings/**`。**跨模块：** UI 规范和公共组件。

任务：提供/求助帖子创建、编辑、浏览、搜索和详情；保持样式统一与响应式。

使用共享接口：`listListings`、`getListing`、`createListing`、`updateListing`；可先依赖 MSW Mock 数据，不能自己在组件里伪造数据库。

验收：自己帖子可编辑、他人帖子不能编辑；offer/need 浏览与搜索正确；空标题、纯空格、错误 API 结果有反馈；对应单元测试和浏览器路径可复现。

不负责预约审批和评价业务；与 B 的衔接只需要传递 `listingId`/查看详情入口。
