import { describe, expect, it } from 'vitest';
import { validateReview } from './fulfillment';

describe('validateReview', () => {
  it.each(['', '0', '6', '4.5', '01', ' 3 ', '5\n'])('rejects invalid rating %j', (rating) => {
    expect(validateReview(rating, '有帮助')).toEqual({
      field: 'rating',
      error: '请选择 1 到 5 分。',
    });
  });

  it('rejects blank comments', () => {
    expect(validateReview('3', '  \n\t')).toEqual({ field: 'comment', error: '请输入评价内容。' });
  });

  it.each(['1', '5'])('trims comments while accepting rating %s', (rating) => {
    expect(validateReview(rating, '  有帮助\n')).toEqual({
      review: { rating: Number(rating), comment: '有帮助' },
    });
  });
});
