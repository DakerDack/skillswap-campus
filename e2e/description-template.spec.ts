import { expect, test } from '@playwright/test';

test('发布提纲可以取消，按实际填写追加，回到说明后由用户确认发布', async ({ page }) => {
  await page.goto('/publish');
  const form = page.getByRole('form', { name: '帖子表单' });
  await form.getByLabel(/^标题/).fill('校园人像构图入门');
  await form.getByLabel(/^分类/).selectOption('摄影');
  const description = form.getByLabel(/^详细说明/);
  const original = '在操场集合。\n请提前确认时间。';
  await description.fill(original);
  const trigger = form.getByRole('button', { name: '用模板写说明' });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const template = page.getByRole('dialog', { name: '提供技能' });
  const insert = template.getByRole('button', { name: '追加到说明' });
  await expect(insert).toBeDisabled();
  await template.getByLabel('适合谁').fill('第一次接触摄影的同学');
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(description).toHaveValue(original);
  await form.getByLabel('帖子类型').selectOption('need');
  await trigger.click();
  await expect(page.getByLabel('我的基础')).toHaveValue('');
  await page.keyboard.press('Escape');
  await form.getByLabel('帖子类型').selectOption('offer');
  await trigger.click();
  await template.getByLabel('60 分钟能完成什么').fill('用三分法拍摄一组人像');
  await insert.click();
  await expect(description).toBeFocused();
  const combined =
    original + '\n\n适合人群：第一次接触摄影的同学\n60 分钟目标：用三分法拍摄一组人像';
  await expect(description).toHaveValue(combined);
  await trigger.click();
  await expect(insert).toBeDisabled();
  await template.getByRole('button', { name: '取消' }).click();
  await form.getByRole('button', { name: '发布帖子' }).click();
  const detail = page.getByRole('article');
  await expect(detail).toContainText('用三分法拍摄一组人像');
  await expect(detail).not.toContainText('需要准备');
});

test('窄屏求助提纲按角色给出提示，编辑时保留原说明并可取消整个编辑', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/listings/listing-python');
  await page.getByLabel('演示身份').selectOption('demo-b');
  await page.getByRole('button', { name: '编辑帖子' }).click();
  const form = page.getByRole('form', { name: '帖子表单' });
  const description = form.getByLabel(/^详细说明/);
  const original = await description.inputValue();
  await form.getByRole('button', { name: '用模板写说明' }).click();
  const template = page.getByRole('dialog', { name: '寻求帮助' });
  await template.getByLabel('我的基础').fill('已安装 Python');
  await template.getByLabel('60 分钟想解决什么').fill('完成第一个脚本');
  await template.getByLabel('我能准备什么').fill('笔记本电脑');
  expect(await template.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await template.getByRole('button', { name: '追加到说明' }).click();
  await expect(description).toHaveValue(
    original + '\n\n我的基础：已安装 Python\n60 分钟目标：完成第一个脚本\n我能准备：笔记本电脑',
  );
  await form.getByRole('button', { name: '取消编辑' }).click();
  await expect(page.getByRole('article')).toContainText(original);
  await expect(page.getByRole('article')).not.toContainText('完成第一个脚本');
});
