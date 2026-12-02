# 对应远程仓库的创建与首次推送

## Gitee（与之前的 Web 课程作业仓库保持同一平台）
1. 登录 Gitee，打开 https://gitee.com/projects/new 创建一个**空仓库**。
2. 建议：仓库名 `skillswap-campus`；描述 `SkillSwap Campus - Web 编程三人期末大作业`；按需要选择私有/公开；**不要初始化 README 或 .gitignore**。
3. 在本目录执行：

```bash
git remote add origin https://gitee.com/<你的账号>/skillswap-campus.git
git push -u origin main
git push -u origin develop
```

## GitHub（如果想使用已连接的 GitHub 账号）
1. 登录 https://github.com/new ，创建一个**空仓库** `skillswap-campus`。
2. 不要初始化 README / .gitignore / License。
3. 在本目录执行：

```bash
git remote add origin https://github.com/<你的账号>/skillswap-campus.git
git push -u origin main
git push -u origin develop
```

## 注意
以上二选一；若已有 origin 请不要重复执行 `git remote add`，先检查 `git remote -v`。三位成员加入仓库后各自使用 feature 分支并行开发。旧项目 `web-todo-v2` 不涉及本次项目。
