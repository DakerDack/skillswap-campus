/** 公共基线 v1；修改签名须同步 CONTRACT.md 和受影响模块。 */
export type UserId = string;
export type ListingKind = 'offer' | 'need';
export type BookingStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED' | 'COMPLETED';

export interface User {
  id: UserId;
  nickname: string;
}

// 含空格，账号注册规则不允许用户占用此标识。
export const EXAMPLE_OWNER = 'SkillSwap 示例';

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
  providerId: UserId;
  consumerId: UserId;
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
  'INVALID_INPUT',
  'NOT_FOUND',
  'FORBIDDEN',
  'CONFLICT',
  'INVALID_STATE',
  'NETWORK_ERROR',
] as const;
export type ApiErrorCode = (typeof API_ERROR_CODES)[number];
export type ApiResult<T> =
  { ok: true; data: T } | { ok: false; error: { code: ApiErrorCode; message: string } };

export const BOOKING_DURATION_MINUTES = 60;

export interface ListingFilters {
  kind?: ListingKind;
  category?: string;
  query?: string;
  ownerId?: UserId;
}
export type CreateListingInput = Pick<Listing, 'kind' | 'title' | 'category' | 'description'>;
export type UpdateListingInput = Partial<
  Pick<Listing, 'title' | 'category' | 'description' | 'active'>
>;
export interface CreateBookingInput {
  /** 有效将来时间，必须包含时区；存储为 UTC ISO。 */
  listingId: string;
  scheduledAt: string;
  message?: string;
}
export interface CreateReviewInput {
  bookingId: string;
  rating: number;
  comment: string;
}
/** 身份通过 X-Demo-User 统一传递，输入不得冒认 ownerId/authorId。 */
export interface SkillSwapApi {
  listListings(filters?: ListingFilters): Promise<ApiResult<Listing[]>>;
  getListing(id: string): Promise<ApiResult<Listing>>;
  createListing(input: CreateListingInput): Promise<ApiResult<Listing>>;
  updateListing(id: string, input: UpdateListingInput): Promise<ApiResult<Listing>>;
  createBooking(input: CreateBookingInput): Promise<ApiResult<Booking>>;
  respondBooking(id: string, decision: 'accept' | 'reject'): Promise<ApiResult<Booking>>;
  cancelBooking(id: string): Promise<ApiResult<Booking>>;
  listMyBookings(filters?: { status?: BookingStatus }): Promise<ApiResult<Booking[]>>;
  getBooking(id: string): Promise<ApiResult<Booking>>;
  completeBooking(id: string): Promise<ApiResult<Booking>>;
  createReview(input: CreateReviewInput): Promise<ApiResult<Review>>;
  listReviews(listingId: string): Promise<ApiResult<Review[]>>;
}
