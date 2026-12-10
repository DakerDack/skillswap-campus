import { expect, test } from '@playwright/test';

test('首页主文案与展示标题保持阅读间距，放大文字后仍不遮挡入口或下一区块', async ({ page }) => {
  for (const width of [1920, 1440, 1280, 1051, 1050, 768, 651, 650, 375, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/');
    await page.getByRole('article', { name: '校园摄影入门指导', exact: true }).waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const enlarged of [false, true]) {
      if (enlarged)
        await page.locator('.creative-home-description > p').evaluate((element) => {
          element.style.fontSize = `${parseFloat(getComputedStyle(element).fontSize) * 2}px`;
        });
      const title = (await page.locator('.creative-home-title').boundingBox())!;
      const copy = (await page.locator('.creative-home-copy').boundingBox())!;
      const hero = (await page.locator('.creative-home-hero').boundingBox())!;
      const market = (await page.locator('.home-market').boundingBox())!;
      // Anton 的字形超出紧行高盒子，额外保留 24px，不能只比较元素是否相交。
      expect(
        copy.y - title.y - title.height,
        `${width}px enlarged=${enlarged}`,
      ).toBeGreaterThanOrEqual(24);
      expect(copy.y + copy.height).toBeLessThanOrEqual(hero.y + hero.height);
      expect(hero.y + hero.height).toBeLessThanOrEqual(market.y);
      for (const link of await page.locator('.creative-home-actions a').all()) {
        await link.scrollIntoViewIfNeeded();
        expect(
          await link.evaluate((element) => {
            const bounds = element.getBoundingClientRect();
            return element.contains(
              document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2),
            );
          }),
        ).toBe(true);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
    }
  }
});
