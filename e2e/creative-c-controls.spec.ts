import { expect, test } from '@playwright/test';

test('C方案按压只缩圆钮，文字与按钮不跳动，减少动态保留真实操作', async ({ page }) => {
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const reduced of [false, true]) {
      await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
      for (const publish of [false, true]) {
        await page.goto('/explore');
        await expect(page.getByRole('article')).toHaveCount(20);
        const button = publish
          ? page.getByRole('link', { name: '发布技能或需求' })
          : page.getByRole('button', { name: '应用筛选', exact: true });
        const icon = button.locator('.creative-action-icon');
        const label = button.locator('.creative-action-label');
        await button.hover();
        await expect(button).toHaveCSS('transform', 'none');
        const beforeButton = (await button.boundingBox())!;
        const beforeLabel = (await label.boundingBox())!;
        const diameter = await icon.evaluate((element) =>
          parseFloat(getComputedStyle(element).width),
        );
        await page.mouse.down();
        try {
          if (reduced) {
            await expect(icon).toHaveCSS('transform', 'none');
            await expect(icon).toHaveCSS('transition-duration', '0s');
          } else {
            await expect.poll(async () => (await icon.boundingBox())!.width).toBeLessThan(diameter);
          }
          const heldButton = (await button.boundingBox())!;
          const heldLabel = (await label.boundingBox())!;
          for (const axis of ['x', 'y', 'width', 'height'] as const) {
            expect(Math.abs(heldButton[axis] - beforeButton[axis])).toBeLessThan(1);
            expect(Math.abs(heldLabel[axis] - beforeLabel[axis])).toBeLessThan(1);
          }
        } finally {
          await page.mouse.up();
        }
        if (publish) {
          await expect(page).toHaveURL(/\/publish$/);
          await expect(page.getByRole('form', { name: '帖子表单' })).toBeVisible();
        } else {
          await expect(page.getByRole('form', { name: '筛选帖子' }).getByRole('status')).toHaveText(
            /筛选已应用/,
          );
          await expect(page.getByRole('article')).toHaveCount(20);
        }
      }
    }
  }
});
