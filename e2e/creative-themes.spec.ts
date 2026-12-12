import { fillCategory } from './category-helpers';
import { expect, test, type Page } from '@playwright/test';

type Artwork = 'photo' | 'code' | 'type';
const artSources = {
  photo: '/creative/round-2/camera-cutout.png',
  code: '/creative/round-2/coding-desk.png',
};
const navigation = (page: Page, label: string) =>
  page.getByRole('navigation', { name: '主导航' }).getByRole('link', { name: label, exact: true });

async function expectArtwork(page: Page, title: string, id: string, art: Artwork) {
  const card = page.getByRole('article', { name: title, exact: true });
  await expect(card).toHaveAttribute('data-art', art);
  await expect(card.getByRole('link', { name: '查看详情', exact: true })).toHaveAttribute(
    'href',
    `/listings/${id}`,
  );
  const image = card.locator('img');
  if (art === 'type') {
    await expect(image).toHaveCount(0);
    await expect(card).not.toContainText('FOCUS.');
    await expect(card).not.toContainText('HELLO,');
  } else {
    await expect(image).toHaveCount(1);
    await expect(image).toHaveAttribute('src', artSources[art]);
    await expect
      .poll(() =>
        image.evaluate((element) => {
          const img = element as HTMLImageElement;
          return img.complete && img.naturalWidth > 0 && img.naturalHeight > 0;
        }),
      )
      .toBe(true);
    await expect(card).toContainText('编辑配图');
    if (art === 'code') await expect(card).not.toContainText('FOCUS.');
  }
}

async function fillPost(page: Page, title: string, category: string) {
  const form = page.getByRole('form', { name: '帖子表单' });
  await form.getByLabel(/^标题/).fill(title);
  await fillCategory(form, category);
  await form.getByLabel(/^详细说明/).fill('一起练习，分享学习方法。');
  return form;
}

for (const width of [375, 320]) {
  test(`主题配图：${width}px首页与探索均加载两个真实种子的对应图像`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/');
    for (const destination of ['首页', '探索技能']) {
      await navigation(page, destination).click();
      await expectArtwork(page, '校园摄影入门指导', 'listing-photo', 'photo');
      await expectArtwork(page, '希望学习 Python 入门', 'listing-python', 'code');
    }
  });
}

test('主题配图：真实UI发布的新摄影和编程ID经筛选后使用对应图片', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 1000 });
  await page.goto('/publish');
  for (const entry of [
    { title: '周末摄影构图练习', category: '摄影', kind: 'offer', art: 'photo' },
    { title: 'Python 编程入门互助', category: '编程', kind: 'need', art: 'code' },
  ] as const) {
    await navigation(page, '发布需求').click();
    const form = await fillPost(page, entry.title, entry.category);
    await form.getByLabel('帖子类型', { exact: true }).selectOption(entry.kind);
    await form.getByRole('button', { name: '发布帖子', exact: true }).click();
    await expect(page.getByRole('heading', { name: entry.title, exact: true })).toBeVisible();
    const id = new URL(page.url()).pathname.split('/').at(-1)!;
    expect(id).not.toBe('listing-photo');
    expect(id).not.toBe('listing-python');
    await navigation(page, '探索技能').click();
    const filters = page.getByRole('form', { name: '筛选帖子' });
    await filters.getByLabel('关键词', { exact: true }).fill(entry.title);
    await fillCategory(filters, entry.category);
    await filters.getByRole('button', { name: '应用筛选', exact: true }).click();
    await expect(page.getByRole('article')).toHaveCount(1);
    await expectArtwork(page, entry.title, id, entry.art);
  }
});

test('主题配图：同一新ID从摄影编辑为语言再到编程，首页和探索都不残留旧主题', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 1000 });
  await page.goto('/');
  await expect(page.getByRole('article', { name: '校园摄影入门指导', exact: true })).toBeVisible();
  const created = await page.evaluate(async () => {
    const response = await fetch('/api/listings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Demo-User': 'demo-a' },
      body: JSON.stringify({
        kind: 'offer',
        title: '摄影构图交流',
        category: '摄影',
        description: '一起练习，分享学习方法。',
      }),
    });
    return response.json();
  });
  expect(created.ok).toBe(true);
  const id: string = created.data.id;
  expect(['listing-photo', 'listing-python']).not.toContain(id);

  // 通过真实API下架全部预置帖子，保证首页的两个展示位置可以呈现这条新ID。
  const hidden = await page.evaluate(async (createdId) => {
    const listings = await (
      await fetch('/api/listings', { headers: { 'X-Demo-User': 'demo-a' } })
    ).json();
    const results = [];
    for (const listing of listings.data) {
      if (listing.id === createdId) continue;
      const response = await fetch(`/api/listings/${listing.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'X-Demo-User': listing.ownerId },
        body: JSON.stringify({ active: false }),
      });
      results.push(await response.json());
    }
    return results;
  }, id);
  expect(hidden.map((result) => result.ok)).toEqual(Array(20).fill(true));

  let currentTitle = '摄影构图交流';
  for (const entry of [
    { title: '摄影构图交流', category: '摄影', art: 'photo' },
    { title: '英语口语交流', category: '语言', art: 'type' },
    { title: 'Python 编程交流', category: '编程', art: 'code' },
  ] as const) {
    if (entry.title !== currentTitle) {
      await page
        .getByRole('article', { name: currentTitle, exact: true })
        .getByRole('link', { name: '查看详情', exact: true })
        .click();
      await expect(page).toHaveURL(new RegExp(`/listings/${id}$`));
      await page.getByRole('button', { name: '编辑帖子', exact: true }).click();
      const form = await fillPost(page, entry.title, entry.category);
      await form.getByRole('button', { name: '保存修改', exact: true }).click();
      await expect(form).toHaveCount(0);
      await expect(page.getByRole('heading', { name: entry.title, exact: true })).toBeVisible();
      await expect(page).toHaveURL(new RegExp(`/listings/${id}$`));
    }
    for (const destination of ['探索技能', '首页']) {
      await navigation(page, destination).click();
      await expectArtwork(page, entry.title, id, entry.art);
    }
    currentTitle = entry.title;
  }
});
