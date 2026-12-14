import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { http, HttpResponse } from 'msw';
import { createApi } from '../src/shared/api';
import type { ApiResult, Booking, CreateBookingInput } from '../src/shared/contracts';
import { createMockServer } from '../src/shared/mocks/node';
import { createMockStore, resetMockStore } from '../src/shared/mocks/store';

const store = createMockStore();
const server = createMockServer(store);
let actorId = 'demo-b';
const api = createApi(() => actorId);
const future = (hours = 24) => new Date(Date.now() + hours * 3_600_000).toISOString();
const value = <T>(result: ApiResult<T>): T => {
  expect(result.ok).toBe(true);
  if (!result.ok) throw new Error(result.error.message);
  return result.data;
};
const error = (result: unknown, code: string) =>
  expect(result).toMatchObject({ ok: false, error: { code } });
const request = (path: string, method: string, body?: unknown) =>
  fetch(`http://localhost/api${path}`, {
    method,
    headers: { 'X-Demo-User': actorId, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
const createBooking = (input: Partial<CreateBookingInput> = {}) =>
  api.createBooking({ listingId: 'listing-photo', scheduledAt: future(), ...input });

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
beforeEach(() => {
  actorId = 'demo-b';
  resetMockStore(store);
});
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('共享 HTTP API：供需与身份', () => {
  it('支持真实查询参数、大小写搜索和不存在的详情', async () => {
    expect(
      value(await api.listListings({ kind: 'need', category: '编程', query: 'PYTHON' })),
    ).toMatchObject([{ id: 'listing-python' }]);
    const own = value(await api.listListings({ ownerId: 'demo-a' }));
    expect(own).toHaveLength(10);
    expect(own.every((listing) => listing.ownerId === 'demo-a')).toBe(true);
    expect(value(await api.getListing('listing-photo')).ownerId).toBe('demo-a');
    error(await api.getListing('missing'), 'NOT_FOUND');
  });

  it('创建及编辑归当前身份，裁剪空白且下架不泄露给他人', async () => {
    const listing = value(
      await api.createListing({
        kind: 'offer',
        title: '  英语练习  ',
        category: ' 语言 ',
        description: ' 练习口语 ',
      }),
    );
    expect(listing).toMatchObject({ ownerId: 'demo-b', active: true, title: '英语练习' });
    expect(
      value(await api.updateListing(listing.id, { active: false, title: ' 改后标题 ' })),
    ).toMatchObject({ active: false, title: '改后标题' });
    expect(value(await api.listListings())).not.toContainEqual(
      expect.objectContaining({ id: listing.id }),
    );
    expect(value(await api.listListings({ ownerId: 'demo-b' }))).toContainEqual(
      expect.objectContaining({ id: listing.id }),
    );
    expect(value(await api.getListing(listing.id)).active).toBe(false);
    actorId = 'demo-a';
    error(await api.getListing(listing.id), 'FORBIDDEN');
    error(await api.updateListing(listing.id, { title: '冒改' }), 'FORBIDDEN');
    expect(value(await api.listListings({ ownerId: 'demo-b' }))).not.toContainEqual(
      expect.objectContaining({ id: listing.id }),
    );
  });

  it.each([
    null,
    [],
    { kind: 'unknown', title: 'x', category: 'x', description: 'x' },
    { kind: 'offer', title: ' ', category: 'x', description: 'x' },
    { kind: 'offer', title: 'x', category: 1, description: 'x' },
    { kind: 'offer', title: 'x', category: 'x', description: ' ' },
    { kind: 'offer', title: 'x', category: 'x', description: 'x', ownerId: 'demo-a' },
  ])('拒绝非法发布体或冒认字段：%j', async (body) => {
    const response = await request('/listings', 'POST', body);
    expect(response.status).toBe(400);
    error(await response.json(), 'INVALID_INPUT');
  });

  it('拒绝非法 JSON、空修改、不可变字段和非法过滤器', async () => {
    const malformed = await fetch('http://localhost/api/listings', {
      method: 'POST',
      headers: { 'X-Demo-User': actorId },
      body: '{',
    });
    error(await malformed.json(), 'INVALID_INPUT');
    actorId = 'demo-a';
    error(await api.updateListing('listing-photo', {}), 'INVALID_INPUT');
    for (const body of [{ kind: 'need' }, { active: 'yes' }, { title: ' ' }]) {
      error(
        await (await request('/listings/listing-photo', 'PATCH', body)).json(),
        'INVALID_INPUT',
      );
    }
    error(await api.updateListing('missing', { title: 'x' }), 'NOT_FOUND');
    for (const query of ['kind=invalid', 'unknown=1', 'kind=offer&kind=need']) {
      error(await (await request(`/listings?${query}`, 'GET')).json(), 'INVALID_INPUT');
    }
  });

  it('每次请求读取最新演示身份，并拒绝未知身份', async () => {
    expect(value(await api.listMyBookings())).toHaveLength(5);
    actorId = 'not-a-demo-user';
    error(await api.listListings(), 'FORBIDDEN');
  });
});

describe('共享 HTTP API：预约边界与状态', () => {
  it('offer/need 都记录明确角色，时间转成 UTC，消息裁剪', async () => {
    const scheduledAt = `${future(100).slice(0, 10)}T10:00:00+08:00`;
    const offer = value(await createBooking({ scheduledAt, message: '  请指导  ' }));
    expect(offer).toMatchObject({
      senderId: 'demo-b',
      receiverId: 'demo-a',
      providerId: 'demo-a',
      consumerId: 'demo-b',
      scheduledAt: new Date(scheduledAt).toISOString(),
      message: '请指导',
      status: 'PENDING',
    });
    actorId = 'demo-a';
    const need = value(
      await createBooking({ listingId: 'listing-python', scheduledAt: future(120) }),
    );
    expect(need).toMatchObject({ providerId: 'demo-a', consumerId: 'demo-b', message: '' });
  });

  it.each([
    '2027-02-30T12:00:00Z',
    '2027-13-01T12:00:00Z',
    '2027-01-01T25:00:00Z',
    '2027-01-01T12:00:00',
    '2027-01-01',
    'not-a-date',
    '2000-01-01T12:00:00Z',
    '2027-01-01T12:00:00+25:00',
  ])('拒绝无效、无时区或过去时间：%s', async (scheduledAt) => {
    error(await createBooking({ scheduledAt }), 'INVALID_INPUT');
  });

  it('拒绝未知帖子、自约、下架帖子及非法预约字段', async () => {
    error(await createBooking({ listingId: 'missing' }), 'NOT_FOUND');
    actorId = 'demo-a';
    error(await createBooking(), 'FORBIDDEN');
    value(await api.updateListing('listing-photo', { active: false }));
    actorId = 'demo-b';
    error(await createBooking(), 'INVALID_STATE');
    for (const body of [
      { listingId: 'listing-photo', scheduledAt: future(), message: 5 },
      { listingId: 'listing-photo', scheduledAt: future(), status: 'ACCEPTED' },
    ])
      error(await (await request('/bookings', 'POST', body)).json(), 'INVALID_INPUT');
  });

  it('并发重复申请只产生一条，等价时区同样去重，终态后可重约', async () => {
    const scheduledAt = future(100);
    const outcomes = await Promise.all([
      createBooking({ scheduledAt }),
      createBooking({ scheduledAt }),
    ]);
    expect(outcomes.filter((result) => result.ok)).toHaveLength(1);
    expect(outcomes.filter((result) => !result.ok)).toMatchObject([
      { error: { code: 'CONFLICT' } },
    ]);
    const booking = value(outcomes.find((result) => result.ok)!);
    const equivalent = scheduledAt.replace('Z', '+00:00');
    error(await createBooking({ scheduledAt: equivalent }), 'CONFLICT');
    value(await api.cancelBooking(booking.id));
    value(await createBooking({ scheduledAt }));
  });

  it('列表、详情与状态过滤可用，错误状态和找不到的记录有统一错误', async () => {
    expect(
      value(await api.listMyBookings({ status: 'ACCEPTED' }))
        .map((booking) => booking.id)
        .sort(),
    ).toEqual(['accepted-need', 'accepted-offer']);
    expect(value(await api.getBooking('pending-offer')).status).toBe('PENDING');
    error(await api.getBooking('missing'), 'NOT_FOUND');
    error(await (await request('/bookings?status=UNKNOWN', 'GET')).json(), 'INVALID_INPUT');
    error(await (await request('/bookings?other=1', 'GET')).json(), 'INVALID_INPUT');
  });

  it('仅帖子作者响应，拒绝后为终态，响应体必须合法', async () => {
    error(await api.respondBooking('pending-offer', 'accept'), 'FORBIDDEN');
    actorId = 'demo-a';
    value(await api.respondBooking('pending-offer', 'reject'));
    error(await api.respondBooking('pending-offer', 'accept'), 'INVALID_STATE');
    error(await api.respondBooking('missing', 'accept'), 'NOT_FOUND');
    for (const body of [{ decision: 'maybe' }, { decision: 'accept', extra: true }]) {
      error(
        await (await request('/bookings/pending-offer/respond', 'POST', body)).json(),
        'INVALID_INPUT',
      );
    }
  });

  it('接受时阻止同提供者重叠，但允许端点相邻', async () => {
    const existing = value(await api.getBooking('accepted-offer'));
    const start = Date.parse(existing.scheduledAt);
    const overlap = value(
      await createBooking({ scheduledAt: new Date(start + 30 * 60_000).toISOString() }),
    );
    const adjacent = value(
      await createBooking({ scheduledAt: new Date(start + 60 * 60_000).toISOString() }),
    );
    actorId = 'demo-a';
    error(await api.respondBooking(overlap.id, 'accept'), 'CONFLICT');
    expect(value(await api.getBooking(overlap.id)).status).toBe('PENDING');
    expect(value(await api.respondBooking(adjacent.id, 'accept')).status).toBe('ACCEPTED');
  });

  it('不同提供者可以同一时段预约，不额外限制需求者时段', async () => {
    const existing = value(await api.getBooking('accepted-offer'));
    const listing = value(
      await api.createListing({
        kind: 'offer',
        title: '辅导',
        category: '学习',
        description: '说明',
      }),
    );
    actorId = 'demo-a';
    const booking = value(
      await createBooking({ listingId: listing.id, scheduledAt: existing.scheduledAt }),
    );
    actorId = 'demo-b';
    expect(value(await api.respondBooking(booking.id, 'accept')).providerId).toBe('demo-b');
  });

  it('PENDING只有申请者取消，ACCEPTED双方可取消，终态不可操作', async () => {
    actorId = 'demo-a';
    error(await api.cancelBooking('pending-offer'), 'FORBIDDEN');
    actorId = 'demo-b';
    expect(value(await api.cancelBooking('pending-offer')).status).toBe('CANCELLED');
    error(await api.cancelBooking('pending-offer'), 'INVALID_STATE');
    actorId = 'demo-a';
    expect(value(await api.cancelBooking('accepted-offer')).status).toBe('CANCELLED');
    actorId = 'demo-b';
    expect(value(await api.cancelBooking('accepted-need')).status).toBe('CANCELLED');
    error(await api.cancelBooking('missing'), 'NOT_FOUND');
    error(
      await (await request('/bookings/completed-offer/cancel', 'POST', { extra: true })).json(),
      'INVALID_INPUT',
    );
  });

  it.each(['accepted-offer', 'accepted-need'])(
    '只有实际需求者可完成 %s，无时钟等待',
    async (id) => {
      actorId = 'demo-a';
      error(await api.completeBooking(id), 'FORBIDDEN');
      actorId = 'demo-b';
      expect(value(await api.completeBooking(id)).status).toBe('COMPLETED');
      error(await api.completeBooking(id), 'INVALID_STATE');
      error(await api.completeBooking('pending-offer'), 'INVALID_STATE');
      error(await api.completeBooking('missing'), 'NOT_FOUND');
    },
  );
});

describe('共享 HTTP API：评价、隔离和客户端失败', () => {
  it('仅已完成的实际需求者评价，每单一次，评价可按帖子公开浏览', async () => {
    actorId = 'demo-a';
    error(
      await api.createReview({ bookingId: 'completed-need', rating: 5, comment: '满意' }),
      'FORBIDDEN',
    );
    actorId = 'demo-b';
    error(
      await api.createReview({ bookingId: 'accepted-need', rating: 5, comment: '满意' }),
      'INVALID_STATE',
    );
    const review = value(
      await api.createReview({ bookingId: 'completed-need', rating: 5, comment: ' 满意 ' }),
    );
    expect(review).toMatchObject({ authorId: 'demo-b', comment: '满意' });
    error(
      await api.createReview({ bookingId: 'completed-need', rating: 4, comment: '再评' }),
      'CONFLICT',
    );
    actorId = 'demo-a';
    expect(value(await api.listReviews('listing-python'))).toEqual([review]);
    expect(value(await api.listReviews('listing-photo'))).toMatchObject([{ id: 'review-offer' }]);
    error(await api.listReviews('missing'), 'NOT_FOUND');
    error(await (await request('/reviews', 'GET')).json(), 'INVALID_INPUT');
    error(
      await api.createReview({ bookingId: 'missing', rating: 5, comment: '满意' }),
      'NOT_FOUND',
    );
  });

  it.each([
    { rating: 0, comment: 'x' },
    { rating: 6, comment: 'x' },
    { rating: 2.5, comment: 'x' },
    { rating: 5, comment: ' ' },
    { rating: '5', comment: 'x' },
    { rating: 5, comment: 'x', authorId: 'demo-a' },
  ])('拒绝非法或冒认评价：%j', async (body) => {
    error(
      await (await request('/reviews', 'POST', { bookingId: 'completed-need', ...body })).json(),
      'INVALID_INPUT',
    );
  });

  it('独立种子仓库不共享对象，重置恢复预置数据与序号', async () => {
    const otherStore = createMockStore();
    const created = value(
      await api.createListing({ kind: 'need', title: 'x', category: 'x', description: 'x' }),
    );
    expect(otherStore.listings.some((listing) => listing.id === created.id)).toBe(false);
    actorId = 'demo-a';
    value(await api.updateListing('listing-photo', { title: '本仓库修改' }));
    expect(otherStore.listings.find((listing) => listing.id === 'listing-photo')?.title).toBe(
      '校园摄影入门指导',
    );
    resetMockStore(store);
    error(await api.getListing(created.id), 'NOT_FOUND');
    expect(
      value(await api.createListing({ kind: 'need', title: 'x', category: 'x', description: 'x' }))
        .id,
    ).toBe(created.id);
    const restored = value(await api.listMyBookings());
    expect(restored).toHaveLength(5);
    expect(restored.map((booking: Booking) => booking.id)).toContain('completed-need');
  });

  it.each([
    () => HttpResponse.error(),
    () => new HttpResponse('<html>错误</html>', { status: 502 }),
    () => HttpResponse.json(null),
    () => HttpResponse.json({ ok: true }),
    () => HttpResponse.json({ ok: false, error: { code: 'UNKNOWN', message: 'x' } }),
    () => HttpResponse.json({ ok: true, data: [], error: { code: 'FORBIDDEN', message: 'x' } }),
  ])('网络或坏信封始终返回 NETWORK_ERROR，不向页面抛异常', async (response) => {
    server.use(http.get('http://localhost/api/listings', response));
    error(await api.listListings(), 'NETWORK_ERROR');
  });
});
