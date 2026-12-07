import type { CreateListingInput } from '../../shared/contracts';

export type ListingErrors = Partial<Record<'title' | 'category' | 'description', string>>;

export function validateListing(input: CreateListingInput): ListingErrors {
  const errors: ListingErrors = {};
  if (!input.title.trim()) errors.title = '请输入标题，不能只有空白。';
  if (!input.category.trim()) errors.category = '请输入分类，不能只有空白。';
  if (!input.description.trim()) errors.description = '请输入详细说明，不能只有空白。';
  return errors;
}
