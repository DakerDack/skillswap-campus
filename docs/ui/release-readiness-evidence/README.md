# 2026-12-07 组合候选证据

这是本地候选 `3d800a400977f8914faa87f275682a1d50d1e48d` 的实际日志和关键截图，不是新的生产部署。完整过程、命令、精确作者 head、审查发现和成员归属见 [审查报告](../../reviews/RELEASE_REVIEW_2026-12-07.md)。

- [源版本与验证范围](source-check.json)：原作者 head 均保留，组合后的唯一额外运行时修改为明确图标；受保护类型/API/依赖/配置/样式未改。
- [工程检查](combination-check.txt)：类型、Lint、格式、89 单元与生产构建通过；保留原 500 kB 警告。
- [100 项完整浏览器结果](combination-e2e.txt)、[16 项 deployment/journeys 预览验收](preview-acceptance.txt)：零失败、跳过、flaky，零重试，不合计为 116 个独立用例。
- [五宽度浏览器采集](browser-check.json)：35 页检查、42 个场景、133 个 Worker API 响应；保留 B 的 41px 控件问题，没有把它过滤成全站视觉通过。
- 图标失败的 [采集日志](capture-favicon-red.txt)和 [浏览器上下文](browser-check-favicon-red.json)原样保留；[A 独立工程检查](favicon-check.txt)和 [三路由图标绿灯](favicon-check.json)记录最小修复验证。
- [桌面预约](booking-1440.png)、[手机预约](booking-375.png)、[320px 详情](listing-320.png)、[375px 网络错误](network-error-375.png)来自最终组合，完整 48 张截图及画廊在本地 `artifacts/creative-edition/release-readiness-2026-12-07/`。

文本日志仅移除终端 ANSI 控制符和统一换行，断言、错误和警告未删改。测试复用原配置，临时适配仅选择已安装 Chrome、绝对输出目录、2 workers、零重试；deployment 依赖项目实际仍为单 worker。触屏为浏览器仿真，不声称物理手机测试。运行后临时预览已关闭；当前生产仍按 [main 45ca981 的线上验收](../../PRODUCTION_ACCEPTANCE.md)解释。
