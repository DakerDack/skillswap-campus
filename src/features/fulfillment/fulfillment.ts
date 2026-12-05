import type { BookingStatus, CreateReviewInput } from '../../shared/contracts';
import { DEMO_USERS } from '../../shared/mocks/seed';

export const bookingStatusLabels: Record<BookingStatus, string> = {
  PENDING: '待处理',
  ACCEPTED: '已接受',
  COMPLETED: '已完成',
  REJECTED: '已拒绝',
  CANCELLED: '已取消',
};

const bookingTime = new Intl.DateTimeFormat('zh-CN', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function displayUser(userId: string) {
  return DEMO_USERS.find((user) => user.id === userId)?.nickname ?? userId;
}

export function formatBookingTime(value: string) {
  return bookingTime.format(new Date(value));
}

export type ReviewFieldError = { field: 'rating' | 'comment'; error: string };

export function validateReview(
  rating: string,
  comment: string,
): ReviewFieldError | { review: Pick<CreateReviewInput, 'rating' | 'comment'> } {
  if (!/^[1-5]$/.test(rating)) return { field: 'rating', error: '请选择 1 到 5 分。' };
  const trimmed = comment.trim();
  if (!trimmed) return { field: 'comment', error: '请输入评价内容。' };
  return { review: { rating: Number(rating), comment: trimmed } };
}
