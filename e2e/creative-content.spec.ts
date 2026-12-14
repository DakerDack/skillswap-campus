import { fillCategory } from './category-helpers';
import { expect, test, type Page } from '@playwright/test';

const nav = (page: Page, name: string) =>
  page.getByRole('navigation', { name: '主导航' }).getByRole('link', { name, exact: true });
async function create(page: Page, kind: 'offer' | 'need', title: string, category: string) {
  return page.evaluate(
    async (input) => {
      const response = await fetch('/api/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Demo-User': 'demo-a' },
        body: JSON.stringify({
          ...input,
          description: '这是通过真实 Mock API 创建的验收记录，用于验证动态内容。',
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(JSON.stringify(result));
      return result.data.id as string;
    },
    { kind, title, category },
  );
}
async function revisit(page: Page) {
  await nav(page, '首页').click();
  await nav(page, '探索技能').click();
}

test('真实新增多类别供需只出现一次，筛选后不补入无关记录', async ({ page }) => {
  await page.goto('/explore');
  await expect(page.getByRole('article')).toHaveCount(20);
  const inputs = [
    ['offer', '音乐节奏训练', '音乐'],
    ['need', '英语口语互助', '语言'],
    ['offer', '海报排版练习', '设计'],
    ['need', 'JavaScript 事件入门', '编程'],
  ] as const;
  const ids = [];
  for (const [kind, title, category] of inputs) ids.push(await create(page, kind, title, category));
  await revisit(page);
  await expect(page.getByRole('article')).toHaveCount(24);
  await expect(page.getByRole('region', { name: '更多供需' }).getByRole('article')).toHaveCount(22);
  for (const [index, [, title]] of inputs.entries()) {
    const record = page.getByRole('article', { name: title, exact: true });
    await expect(record).toHaveCount(1);
    await expect(record.getByRole('link', { name: '查看详情' })).toHaveAttribute(
      'href',
      `/listings/${ids[index]}`,
    );
  }
  await page.getByRole('form', { name: '筛选帖子' }).getByLabel('供需类型').selectOption('offer');
  await page.getByRole('button', { name: '应用筛选' }).click();
  await expect(page.getByRole('article')).toHaveCount(12);
  await expect(page.getByRole('region', { name: '更多供需' }).getByRole('article')).toHaveCount(10);
  for (const record of await page.getByRole('article').all())
    await expect(record).toContainText('提供技能');
  await page
    .getByRole('article', { name: '海报排版练习' })
    .getByRole('link', { name: '查看详情' })
    .click();
  await expect(page.getByRole('heading', { name: '海报排版练习', exact: true })).toBeVisible();
});

test('同一种类型也可自然排布两实卡与剩余列表，单条和空结果不造填充', async ({ page }) => {
  await page.goto('/explore');
  await expect(page.getByRole('article')).toHaveCount(20);
  await create(page, 'offer', '吉他和弦练习', '音乐');
  await create(page, 'offer', '学术英语表达', '语言');
  await revisit(page);
  const filters = page.getByRole('form', { name: '筛选帖子' });
  await filters.getByLabel('供需类型').selectOption('offer');
  await page.getByRole('button', { name: '应用筛选' }).click();
  await expect(page.locator('.creative-feature-grid').getByRole('article')).toHaveCount(2);
  await expect(page.getByRole('region', { name: '更多供需' }).getByRole('article')).toHaveCount(10);
  await filters.getByLabel('关键词').fill('吉他和弦练习');
  await page.getByRole('button', { name: '应用筛选' }).click();
  await expect(page.getByRole('article')).toHaveCount(1);
  await expect(page.getByRole('article', { name: '吉他和弦练习' })).toHaveAttribute(
    'data-art',
    'music',
  );
  await expect(page.getByRole('region', { name: '更多供需' })).toHaveCount(0);
  await filters.getByLabel('关键词').fill('不存在的内容');
  await page.getByRole('button', { name: '应用筛选' }).click();
  await expect(page.getByRole('article')).toHaveCount(0);
  await expect(page.getByRole('main')).toContainText('没有符合条件的帖子');
});

test('编辑原摄影帖子为其他内容后，同ID卡片不保留旧配图和文案', async ({ page }) => {
  await page.goto('/listings/listing-photo');
  await page.getByRole('button', { name: '编辑帖子', exact: true }).click();
  const form = page.getByRole('form', { name: '帖子表单' });
  await form.getByLabel(/^标题/).fill('英语口语互助');
  await fillCategory(form, '语言');
  await form.getByLabel(/^详细说明/).fill('从日常对话开始练习。');
  await form.getByRole('button', { name: '保存修改' }).click();
  await expect(page.getByRole('heading', { name: '英语口语互助', exact: true })).toBeVisible();
  await nav(page, '探索技能').click();
  const card = page.getByRole('article', { name: '英语口语互助' });
  await expect(card).toHaveAttribute('data-art', 'type');
  await expect(card.locator('img')).toHaveCount(0);
  await expect(card).not.toContainText('FOCUS');
  await expect(card).not.toContainText('PHOTOGRAPHY');
  await card.getByRole('button').focus();
  await page.keyboard.press('Enter');
  await expect(card.getByRole('button')).toHaveAccessibleDescription('从日常对话开始练习。');
  await card.getByRole('link', { name: '查看详情' }).click();
  await expect(page).toHaveURL(/\/listings\/listing-photo$/);
});
