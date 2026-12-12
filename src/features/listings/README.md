# 成员 A / 技能供需

分支 feature/skills，文件归属 src/features/listings/**。已实现发布offer/need、探索组合筛选、详情/只读评价、作者编辑/取消及上下架、个人页我的发布。沿冻结公共API，不修改B/C或共享契约。

- index.tsx：保持ExplorePage/PublishPage/ListingDetailPage/MyListingsPanel四个具名入口；非作者且上架时显示公共壳传入的bookingRequest。
- ListingForm.tsx + form.ts：发布/编辑共用表单，必填空白校验、字段反馈、失败保留与重试、重复提交防护。
- CategoryInput.tsx：发布、编辑及探索共用原生 select；选择“自定义分类”后出现文本框，仍接受任意非空分类，不增加固定枚举校验。预置内容覆盖 10 类、20 条供需，详见 [分类覆盖记录](../../../docs/development/A-skill-categories-2026-12-11.md)。
- exploreNavigation.ts：从网址读取 kind/category/q，沿用既有 API 筛选；仅在当前标签页保存详情返回的滚动位置及入口焦点，不保存业务数据。
- 共享 artwork.ts、PosterImage.tsx：十类主题依据当前类别及标题计算，未知/不匹配回退；列表使用延迟加载的轻量缩略图。八类新增原创图的来源、原图校验及提示词见 [素材记录](../../../public/creative/category-themes/SOURCE.md)。
- listings.css 保留基础规则；creative-explore.css、creative-listing-form.css、creative-listing-pages.css 提供当前 Creative 外观。A 明确采用公共 CreativeFeedback，默认 Feedback 保持原样；接入方法见 [控件采用说明](../../../docs/ui/CREATIVE_COMPONENTS.md)。
- form.test.ts：5项校验单测。e2e/listings.spec.ts：17项真实浏览器验收，包括正常CRUD、错误重试、越权、迟到响应和窄屏键盘。

实际命令、失败修复、范围与AI协作证据见 [A开发记录](../../../docs/development/A-skills-2026-12-03.md)。功能范围与验收依据见 [A任务书](../../../docs/tasks/A-listings.md)。演示数据仅当前标签页内存，刷新恢复；没有真实认证、数据库、多设备同步或新增非MVP功能。
