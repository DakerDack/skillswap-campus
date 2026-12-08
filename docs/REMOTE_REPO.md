# GitHub 仓库与分支协作

仓库已创建为 [DakerDack/skillswap-campus](https://github.com/DakerDack/skillswap-campus)，类型 Private，默认分支 main。`origin` 为 `https://github.com/DakerDack/skillswap-campus.git`。不要再次创建同名仓库、执行 `git init` 或重复添加 origin。

## 分支关系

| 分支                  | 用途                                 |
| --------------------- | ------------------------------------ |
| `main`                | 保存验证过的稳定基线和后续可演示版本 |
| `develop`             | 三人日常集成                         |
| `feature/skills`      | A：`src/features/listings/**`        |
| `feature/matching`    | B：`src/features/booking/**`         |
| `feature/fulfillment` | C：`src/features/fulfillment/**`     |

首次准备时五个分支基于同一初始化提交 `867af7de11a591ea12d3062a1065cbd3d9d2b6d6`，该阶段提交与验证见历史 [VALIDATION.md](VALIDATION.md)。当前三模块已进入 main，正式站点为 [Cloudflare Pages](https://skillswap-campus-d8x.pages.dev)，版本和结果见 [12 月 8 日生产验收与发布复验](PRODUCTION_ACCEPTANCE_2026-12-08.md)。继续工作先取得最新 develop 并保留成员已有提交，不再回到初始化基线。V1.1 附件中的旧名 feature/listings、feature/booking 已由明确要求替换，业务目录保持不变。

## 首次取用公共基线

成员取得仓库访问权限后，在干净工作区执行；以下用 A 为例，B/C 改为自己的分支：

```bash
git remote -v
git fetch origin
git switch develop
git merge --ff-only origin/develop
git switch feature/skills
git merge --ff-only develop
```

以上是 feature 尚无独立业务提交时的快进步骤。若已有独立提交导致无法快进，保留成果并正常合并最新 develop、处理冲突；不要为追求相同 SHA 使用 reset、删除分支或强制推送。也不要新建第二个项目覆盖当前目录。

## 提交与集成

- 各人运行公共检查和本模块测试后，正常推送自己的 feature 分支；每完成一个可运行小功能就集成 develop。
- 共享类型、API、状态与路由变更先说明受影响模块并同步契约；无需复杂审批表。不要将他人的模块重写为自己的实现。
- 集成时检查两条主流程和异常路径；通过后再更新 main。测试输出、提交和本人判断保留为课程证据，不能代写个人贡献。
- 部署由用户本人负责。Cloudflare 是已确认的生产平台，Vercel App 授权不是本项目当前前置；后续 main 发布、部署及新版本线上验收分别记录，不自动合并或重新部署。

## 认证与网络排查

`gh auth status` 与 Git Credential Manager 保存的 Git 凭据是两套状态。gh 未单独登录不等于 Git 凭据失效；可用 `git credential-manager github list` 查看已保存账号，不输出令牌。账号归属应先通过认证验证，不猜测组织或换账号绕过权限。

本机此前已启用 Windows 代理 `127.0.0.1:7890`，Git 直连曾超时/被重置。只有确认该代理仍可用时，才可对单次命令使用 `git -c http.proxy=http://127.0.0.1:7890 fetch origin`；这不是所有成员的统一配置，不写进全局或仓库配置。不关闭 TLS 校验，不提交环境密钥。

旧 Todo/W13、web-todo-v2 等仓库不属于本项目范围。
