import type { Locator } from '@playwright/test';

export async function fillCategory(form: Locator, value: string) {
  const category = form.getByLabel(/^分类/);
  const common = await category
    .locator('option')
    .evaluateAll((options) => options.map((option) => (option as HTMLOptionElement).value));
  if (common.includes(value)) {
    await category.selectOption(value);
  } else {
    await category.selectOption('__custom__');
    await form.getByRole('textbox', { name: '自定义分类', exact: true }).fill(value);
  }
}
