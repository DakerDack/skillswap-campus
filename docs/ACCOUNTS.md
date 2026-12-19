# SkillSwap 账号版

## 本地使用

安装依赖后执行 `npm run dev:accounts`，打开 http://127.0.0.1:8793/register 。开发数据库位于 `.wrangler/accounts`，重新启动保留数据。不要上传数据库目录。两位同学可以用不同浏览器或普通窗口与无痕窗口测试，同一浏览器的普通标签页会共享会话。

用户名公开，限 3 至 18 个汉字、英文字母、数字或下划线。英文统一小写。密码至少 10 个字符，最多 72 个 UTF-8 字节。注册后保存恢复码。个人中心可以改密或退出。忘记密码时在登录页用用户名和恢复码重设密码。修改或重置密码会替换恢复码并撤销旧会话。丢失密码和恢复码后没有邮件找回通道。用户名不代表已验证的学校身份。

## 构建和验收

- `npm run check` 和 `npm run test:e2e` 检查课程版。现有静态部署仍可使用 `npm run build` 和 `dist`。
- `npm run test:accounts` 使用独立的本地 D1、8792 端口和 Playwright Chromium。仅装有 Chrome 时可在 PowerShell 先执行 `$env:CHROME_CHANNEL='chrome'`。用例会注册临时账号，禁止指向生产库。
- 账号版使用 `npm run build:accounts` 和 `dist-accounts`，需要同时运行仓库的 Pages Functions。只上传静态文件无法登录。服务不可用时显示错误，禁止回退成演示身份。

## Cloudflare Pages

1. 在目标账号为预览和正式环境分别创建 D1 数据库。在各自的 D1 控制台执行 [初始化 SQL](../migrations/0001_accounts.sql)。建表脚本可重复执行。不要使用本地 wrangler.local.json 发布。
2. 在 Pages 对应环境添加名为 `DB` 的 D1 绑定。先用独立预览项目或预览环境，确保不与正式库混用。设置上面的账号构建命令和输出目录，确保仓库根目录的 functions 参与部署。检查现有 Git 自动发布设置，保留可回滚的课程版。
3. 在 HTTPS 预览地址访问 `/api/auth/session`，新浏览器应返回空身份。验证注册、重复用户名、错误密码、跨浏览器预约、刷新保持与退出。确认登录 Cookie 有 Secure、HttpOnly 和 SameSite=Lax。查看 Functions 日志，确认账号操作的 CPU 用量符合[当前套餐限制](https://developers.cloudflare.com/workers/platform/limits/)。bcryptjs 成本因子 10 可能超过免费额度。不要通过降低口令保护强度解决超限。
4. 预览验收后再切换正式环境。回滚前保留 D1 数据，避免覆盖账号或订单。当前分支没有对线上环境执行迁移。

## 数据和限制

D1 保存密码哈希、恢复码摘要和会话摘要。会话有效期 7 天。每个 10 分钟窗口，同一 IP 最多 60 次、同一用户名最多 12 次账号凭据提交。浏览器本地存储只记录账号变化时间用于通知其他标签页，账号凭据不写入本地存储。业务数据按记录保存，提交时校验版本及有效会话，并发冲突返回 409。当前按业务类别读取记录再应用共享规则，适合小规模试用。大规模开放前需按查询建立索引、分页、评估同校园出口限流和数据备份。
