import { http, HttpResponse, type HttpResponseResolver } from 'msw';
import {
  BOOKING_DURATION_MINUTES,
  type ApiErrorCode,
  type Booking,
  type ListingKind,
  type UserId,
} from '../contracts';
import { DEMO_USERS } from './seed';
import { createMockStore, type MockStore } from './store';

const statuses = ['PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED', 'COMPLETED'];
const success = (data: unknown, status = 200) => HttpResponse.json({ ok: true, data }, { status });
function failure(code: Exclude<ApiErrorCode, 'NETWORK_ERROR'>, message: string) {
  const status = {
    INVALID_INPUT: 400,
    NOT_FOUND: 404,
    FORBIDDEN: 403,
    CONFLICT: 409,
    INVALID_STATE: 409,
  }[code];
  return HttpResponse.json({ ok: false, error: { code, message } }, { status });
}
const invalid = () => failure('INVALID_INPUT', '请求字段、格式或取值不正确。');
const text = (value: unknown) => (typeof value === 'string' ? value.trim() : null);

async function body(request: Request, allowed: string[], required: string[] = []) {
  try {
    const raw = await request.text();
    const value: unknown = raw.trim() ? JSON.parse(raw) : {};
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
    const record = value as Record<string, unknown>;
    if (
      Object.keys(record).some((key) => !allowed.includes(key)) ||
      required.some((key) => !Object.hasOwn(record, key))
    )
      return null;
    return record;
  } catch {
    return null;
  }
}

function params(request: Request, allowed: string[]) {
  const search = new URL(request.url).searchParams;
  const keys = [...search.keys()];
  return keys.some((key) => !allowed.includes(key)) || new Set(keys).size !== keys.length
    ? null
    : search;
}

/** Date.parse 会把 2 月 30 日滚到 3 月；先校验原始日历字段，避免静默改期。 */
function futureTime(value: unknown) {
  if (typeof value !== 'string') return null;
  const match =
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,3})?(Z|[+-](\d{2}):(\d{2}))$/.exec(
      value,
    );
  if (!match) return null;
  const [
    ,
    yearText,
    monthText,
    dayText,
    hourText,
    minuteText,
    secondText,
    ,
    offsetHour = '0',
    offsetMinute = '0',
  ] = match;
  const year = Number(yearText),
    month = Number(monthText),
    day = Number(dayText);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const monthDays = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > monthDays[month - 1] ||
    Number(hourText) > 23 ||
    Number(minuteText) > 59 ||
    Number(secondText) > 59 ||
    Number(offsetHour) > 23 ||
    Number(offsetMinute) > 59
  )
    return null;
  const instant = Date.parse(value);
  return Number.isFinite(instant) && instant > Date.now() ? new Date(instant).toISOString() : null;
}

type Resolver = (
  request: Request,
  actorId: UserId,
  path: Record<string, string | readonly string[] | undefined>,
) => Response | Promise<Response>;
function withActor(resolve: Resolver): HttpResponseResolver {
  return ({ request, params: path }) => {
    const actorId = request.headers.get('X-Demo-User');
    if (!actorId || !DEMO_USERS.some((user) => user.id === actorId))
      return failure('FORBIDDEN', '请选择有效的演示身份。');
    return resolve(request, actorId, path);
  };
}

export function createHandlers(store: MockStore) {
  function bookingFor(id: string, actorId: UserId): Booking | Response {
    const booking = store.bookings.find((item) => item.id === id);
    if (!booking) return failure('NOT_FOUND', '预约不存在。');
    if (booking.senderId !== actorId && booking.receiverId !== actorId)
      return failure('FORBIDDEN', '只能访问自己参与的预约。');
    return booking;
  }

  return [
    http.get(
      '*/api/listings',
      withActor((request, actorId) => {
        const query = params(request, ['kind', 'category', 'query', 'ownerId']);
        if (!query) return invalid();
        const kind = query.get('kind'),
          category = query.get('category')?.trim();
        const ownerId = query.get('ownerId')?.trim(),
          search = query.get('query')?.trim().toLocaleLowerCase();
        if (
          (kind !== null && kind !== 'offer' && kind !== 'need') ||
          category === '' ||
          ownerId === ''
        )
          return invalid();
        return success(
          store.listings.filter(
            (listing) =>
              (listing.active || (ownerId === actorId && listing.ownerId === actorId)) &&
              (!kind || listing.kind === kind) &&
              (!category || listing.category === category) &&
              (!ownerId || listing.ownerId === ownerId) &&
              (!search ||
                `${listing.title} ${listing.description}`.toLocaleLowerCase().includes(search)),
          ),
        );
      }),
    ),
    http.get(
      '*/api/listings/:id',
      withActor((_request, actorId, path) => {
        const listing = store.listings.find((item) => item.id === path.id);
        if (!listing) return failure('NOT_FOUND', '帖子不存在。');
        if (!listing.active && listing.ownerId !== actorId)
          return failure('FORBIDDEN', '此帖子已下架。');
        return success(listing);
      }),
    ),
    http.post(
      '*/api/listings',
      withActor(async (request, actorId) => {
        const input = await body(
          request,
          ['kind', 'title', 'category', 'description'],
          ['kind', 'title', 'category', 'description'],
        );
        if (!input || (input.kind !== 'offer' && input.kind !== 'need')) return invalid();
        const title = text(input.title),
          category = text(input.category),
          description = text(input.description);
        if (!title || !category || !description) return invalid();
        const listing = {
          id: `listing-${store.nextId++}`,
          ownerId: actorId,
          kind: input.kind as ListingKind,
          title,
          category,
          description,
          active: true,
        };
        store.listings.push(listing);
        return success(listing, 201);
      }),
    ),
    http.patch(
      '*/api/listings/:id',
      withActor(async (request, actorId, path) => {
        const input = await body(request, ['title', 'category', 'description', 'active']);
        if (
          !input ||
          !Object.keys(input).length ||
          Object.entries(input).some(([key, value]) =>
            key === 'active' ? typeof value !== 'boolean' : !text(value),
          )
        )
          return invalid();
        const listing = store.listings.find((item) => item.id === path.id);
        if (!listing) return failure('NOT_FOUND', '帖子不存在。');
        if (listing.ownerId !== actorId) return failure('FORBIDDEN', '只能编辑自己的帖子。');
        Object.assign(
          listing,
          Object.fromEntries(
            Object.entries(input).map(([key, value]) => [
              key,
              typeof value === 'string' ? value.trim() : value,
            ]),
          ),
        );
        return success(listing);
      }),
    ),
    http.post(
      '*/api/bookings',
      withActor(async (request, actorId) => {
        const input = await body(
          request,
          ['listingId', 'scheduledAt', 'message'],
          ['listingId', 'scheduledAt'],
        );
        if (!input) return invalid();
        const listingId = text(input.listingId),
          scheduledAt = futureTime(input.scheduledAt);
        const message = input.message === undefined ? '' : text(input.message);
        if (!listingId || !scheduledAt || message === null) return invalid();
        const listing = store.listings.find((item) => item.id === listingId);
        if (!listing) return failure('NOT_FOUND', '帖子不存在。');
        if (!listing.active) return failure('INVALID_STATE', '下架帖子不能新建预约。');
        if (listing.ownerId === actorId) return failure('FORBIDDEN', '不能申请自己的帖子。');
        if (
          store.bookings.some(
            (item) =>
              item.senderId === actorId &&
              item.listingId === listingId &&
              item.scheduledAt === scheduledAt &&
              (item.status === 'PENDING' || item.status === 'ACCEPTED'),
          )
        )
          return failure('CONFLICT', '已有相同时段的有效申请。');
        const booking: Booking = {
          id: `booking-${store.nextId++}`,
          listingId,
          senderId: actorId,
          receiverId: listing.ownerId,
          providerId: listing.kind === 'offer' ? listing.ownerId : actorId,
          consumerId: listing.kind === 'offer' ? actorId : listing.ownerId,
          scheduledAt,
          status: 'PENDING',
          message,
        };
        store.bookings.push(booking);
        return success(booking, 201);
      }),
    ),
    http.get(
      '*/api/bookings',
      withActor((request, actorId) => {
        const query = params(request, ['status']);
        if (!query) return invalid();
        const status = query.get('status');
        if (status !== null && !statuses.includes(status)) return invalid();
        return success(
          store.bookings.filter(
            (booking) =>
              (booking.senderId === actorId || booking.receiverId === actorId) &&
              (!status || booking.status === status),
          ),
        );
      }),
    ),
    http.get(
      '*/api/bookings/:id',
      withActor((_request, actorId, path) => {
        const booking = bookingFor(String(path.id), actorId);
        return booking instanceof Response ? booking : success(booking);
      }),
    ),
    http.post(
      '*/api/bookings/:id/respond',
      withActor(async (request, actorId, path) => {
        const input = await body(request, ['decision'], ['decision']);
        if (!input || (input.decision !== 'accept' && input.decision !== 'reject'))
          return invalid();
        const booking = bookingFor(String(path.id), actorId);
        if (booking instanceof Response) return booking;
        if (booking.receiverId !== actorId) return failure('FORBIDDEN', '只有帖子作者能回应预约。');
        if (booking.status !== 'PENDING') return failure('INVALID_STATE', '只能回应待处理预约。');
        const duration = BOOKING_DURATION_MINUTES * 60_000,
          start = Date.parse(booking.scheduledAt);
        if (
          input.decision === 'accept' &&
          store.bookings.some(
            (other) =>
              other.id !== booking.id &&
              other.providerId === booking.providerId &&
              other.status === 'ACCEPTED' &&
              start < Date.parse(other.scheduledAt) + duration &&
              Date.parse(other.scheduledAt) < start + duration,
          )
        )
          return failure('CONFLICT', '提供者在此时段已有预约。');
        booking.status = input.decision === 'accept' ? 'ACCEPTED' : 'REJECTED';
        return success(booking);
      }),
    ),
    http.post(
      '*/api/bookings/:id/cancel',
      withActor(async (request, actorId, path) => {
        if (!(await body(request, []))) return invalid();
        const booking = bookingFor(String(path.id), actorId);
        if (booking instanceof Response) return booking;
        if (booking.status !== 'PENDING' && booking.status !== 'ACCEPTED')
          return failure('INVALID_STATE', '此预约不能取消。');
        if (booking.status === 'PENDING' && booking.senderId !== actorId)
          return failure('FORBIDDEN', '待处理预约仅申请者可以取消。');
        booking.status = 'CANCELLED';
        return success(booking);
      }),
    ),
    http.post(
      '*/api/bookings/:id/complete',
      withActor(async (request, actorId, path) => {
        if (!(await body(request, []))) return invalid();
        const booking = bookingFor(String(path.id), actorId);
        if (booking instanceof Response) return booking;
        if (booking.consumerId !== actorId)
          return failure('FORBIDDEN', '只有实际需求者能确认完成。');
        if (booking.status !== 'ACCEPTED')
          return failure('INVALID_STATE', '只有已接受的预约能确认完成。');
        booking.status = 'COMPLETED';
        return success(booking);
      }),
    ),
    http.post(
      '*/api/reviews',
      withActor(async (request, actorId) => {
        const input = await body(
          request,
          ['bookingId', 'rating', 'comment'],
          ['bookingId', 'rating', 'comment'],
        );
        if (!input) return invalid();
        const bookingId = text(input.bookingId),
          comment = text(input.comment);
        if (
          !bookingId ||
          !comment ||
          typeof input.rating !== 'number' ||
          !Number.isInteger(input.rating) ||
          input.rating < 1 ||
          input.rating > 5
        )
          return invalid();
        const booking = bookingFor(bookingId, actorId);
        if (booking instanceof Response) return booking;
        if (booking.consumerId !== actorId) return failure('FORBIDDEN', '只有实际需求者能评价。');
        if (booking.status !== 'COMPLETED') return failure('INVALID_STATE', '完成预约后才能评价。');
        if (store.reviews.some((review) => review.bookingId === bookingId))
          return failure('CONFLICT', '此预约已经评价。');
        const review = {
          id: `review-${store.nextId++}`,
          bookingId,
          authorId: actorId,
          rating: input.rating,
          comment,
        };
        store.reviews.push(review);
        return success(review, 201);
      }),
    ),
    http.get(
      '*/api/reviews',
      withActor((request) => {
        const query = params(request, ['listingId']),
          listingId = query?.get('listingId')?.trim();
        if (!listingId) return invalid();
        if (!store.listings.some((listing) => listing.id === listingId))
          return failure('NOT_FOUND', '帖子不存在。');
        const bookingIds = new Set(
          store.bookings
            .filter((booking) => booking.listingId === listingId)
            .map((booking) => booking.id),
        );
        return success(store.reviews.filter((review) => bookingIds.has(review.bookingId)));
      }),
    ),
    http.all('*/api/*', () => failure('NOT_FOUND', 'API 路径或方法不存在。')),
  ];
}

export const mockStore = createMockStore();
export const handlers = createHandlers(mockStore);
