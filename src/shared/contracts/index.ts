/** 初始公共数据契约：正式开发前须经 Codex 结合 V1.1 复核。 */
export type UserId = string;
export type ListingKind = 'offer' | 'need';
export type BookingStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED' | 'COMPLETED';

export interface User {
  id: UserId;
  nickname: string;
}

export interface Listing {
  id: string;
  ownerId: UserId;
  kind: ListingKind;
  title: string;
  category: string;
  description: string;
  active: boolean;
}

export interface Booking {
  id: string;
  listingId: string;
  senderId: UserId;
  receiverId: UserId;
  scheduledAt: string;
  status: BookingStatus;
  message: string;
}

export interface Review {
  id: string;
  bookingId: string;
  authorId: UserId;
  rating: number;
  comment: string;
}

export const API_ERROR_CODES = [
  'INVALID_INPUT', 'NOT_FOUND', 'FORBIDDEN',
  'CONFLICT', 'INVALID_STATE', 'NETWORK_ERROR',
] as const;
export type ApiErrorCode = (typeof API_ERROR_CODES)[number];
export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: ApiErrorCode; message: string } };
