# 探索体验证据 / 2026-12-11

代码和失败定位见 [开发记录](../../development/A-explore-experience-2026-12-11.md)。本目录只收集真实执行结果与截图，没有制作概念效果图。手机为 Chrome 触屏模拟。

- [完整探索 1440px](explore-1440.png) / [1280px](explore-1280.png)：两张原摄影/编程海报及去重后的类别缩略列表。
- [音乐 1440px](music-1440.png) / [375px](music-375.png) / [触屏翻转背面](music-back-375.png)：新主题配图与现有翻转。
- [375px 品牌原生分类菜单](category-picker-375.png) / [自定义分类输入](custom-category.png)。
- [质量检查输出](check-final.txt)（仅去除行尾空白）、[浏览器红绿统计](test-summary.json)、[五宽度交互/错误记录](final-visual.json)、[原图校验](asset-check.txt)。

本地执行命令：

```powershell
npm.cmd run check
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='D:/SkillSwap Campus/artifacts/creative-edition/explore-experience-2026-12-11/regression-final-results.json'
npx.cmd playwright test --config node_modules/.cache/image-fix-local.config.mjs --output=artifacts/creative-edition/explore-experience-2026-12-11/regression-final-browser --reporter=line,json
npx.cmd playwright test --config node_modules/.cache/image-fix-local.config.mjs e2e/explore-experience.spec.ts --grep 筛选网址 --repeat-each=15 --reporter=line
node node_modules/.cache/explore-visual.mjs final
node node_modules/.cache/explore-details.mjs final
python node_modules/.cache/verify-explore-assets.py
```

`node_modules/.cache/image-fix-local.config.mjs` 只继承原 Playwright 配置并设置安装的 Chrome、2 workers、4187 预览端口和显式项目根目录，所有 e2e 文件照常运行，0 重试；配置未提交。JSON 相对路径以配置目录为根，实际报告已从 `.cache/artifacts/...` 收集回当前 artifacts 目录。本地配置等价内容：

```js
import { defineConfig, devices } from '@playwright/test';
import baseline from '../../playwright.config.ts';
export default defineConfig({
  ...baseline,
  testDir: 'D:/SkillSwap Campus/e2e',
  webServer: {
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4187 --strictPort',
    url: 'http://127.0.0.1:4187',
    cwd: 'D:/SkillSwap Campus',
    reuseExistingServer: false,
  },
  use: { ...baseline.use, baseURL: 'http://127.0.0.1:4187' },
  workers: 2,
  projects: [
    { name: 'installed-chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
  ],
});
```

新检出环境仍可直接使用仓库原命令 `npm ci`、`npm run check`、安装 Playwright Chromium 后 `npm run test:e2e`；GitHub CI 沿原流程执行，不删除或放宽原断言。视觉脚本等待字体/图像解码和翻转结束；为全页截图临时让 lazy 图片完成解码，不改变应用按需加载实现。完整原始产物留在本机 Git 忽略目录。
