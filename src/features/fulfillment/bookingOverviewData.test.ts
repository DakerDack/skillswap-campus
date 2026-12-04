import { describe, expect, it, vi } from 'vitest';
import type { ApiResult, Booking, SkillSwapApi } from '../../shared/contracts';
import { createSeedData } from '../../shared/mocks/seed';
import { loadBookingOverview } from './bookingOverviewData';

function setup() {
  const seed = createSeedData(Date.UTC(2026, 11, 1));
  const api = {
    listMyBookings: vi.fn<SkillSwapApi['listMyBookings']>(),
    getListing: vi.fn<SkillSwapApi['getListing']>(),
    listReviews: vi.fn<SkillSwapApi['listReviews']>(),
  };
  api.listMyBookings.mockResolvedValue({ ok: true, data: seed.bookings });
  api.getListing.mockImplementation(async (id) => {
    const listing = seed.listings.find((item) => item.id === id);
    return listing
      ? { ok: true, data: listing }
      : { ok: false, error: { code: 'NOT_FOUND', message: '帖子不存在' } };
  });
  api.listReviews.mockResolvedValue({ ok: true, data: seed.reviews });
  return { api, seed };
}

describe('C：预约列表和互助历史', () => {
  it('将筛选状态传给 API，每个帖子仅查询一次，列表不读取评价', async () => {
    const { api, seed } = setup();
    const bookings = [seed.bookings[1], { ...seed.bookings[1], id: 'another-offer' }];
    api.listMyBookings.mockResolvedValue({ ok: true, data: bookings });

    const result = await loadBookingOverview(api, { status: 'ACCEPTED' });

    expect(api.listMyBookings).toHaveBeenCalledWith({ status: 'ACCEPTED' });
    expect(api.getListing).toHaveBeenCalledExactlyOnceWith('listing-photo');
    expect(api.listReviews).not.toHaveBeenCalled();
    expect(result).toEqual({
      ok: true,
      data: bookings.map((booking) => ({ booking, listing: { ok: true, data: seed.listings[0] } })),
    });
  });

  it('历史保留各类终态并按预约时间倒序，只展示与当前预约匹配的评价', async () => {
    const { api, seed } = setup();
    const photo = seed.bookings.find(({ id }) => id === 'completed-offer')!;
    const python = seed.bookings.find(({ id }) => id === 'completed-need')!;
    const cancelled: Booking = { ...photo, id: 'cancelled', status: 'CANCELLED' };
    const rejected: Booking = { ...python, id: 'rejected', status: 'REJECTED' };
    const anotherCompleted: Booking = { ...photo, id: 'another-completed' };
    api.listMyBookings.mockResolvedValue({
      ok: true,
      data: [...seed.bookings, cancelled, rejected, anotherCompleted],
    });
    api.listReviews.mockImplementation(async (id) => ({
      ok: true,
      data: id === 'listing-photo' ? seed.reviews : [],
    }));

    const result = await loadBookingOverview(api, { history: true });

    expect(api.listReviews).toHaveBeenCalledTimes(2);
    expect(result.ok && result.data.map(({ booking, review }) => [booking.id, review])).toEqual([
      ['completed-need', { ok: true, data: undefined }],
      ['rejected', undefined],
      ['completed-offer', { ok: true, data: seed.reviews[0] }],
      ['cancelled', undefined],
      ['another-completed', { ok: true, data: undefined }],
    ]);
  });

  it('帖子隐藏与评价读取失败时仍然返回已有预约', async () => {
    const { api, seed } = setup();
    const booking = seed.bookings.find(({ id }) => id === 'completed-offer')!;
    const listingFailure = {
      ok: false,
      error: { code: 'FORBIDDEN', message: '帖子已下架' },
    } as const;
    const reviewFailure = {
      ok: false,
      error: { code: 'NETWORK_ERROR', message: '连接失败' },
    } as const;
    api.listMyBookings.mockResolvedValue({ ok: true, data: [booking] });
    api.getListing.mockResolvedValue(listingFailure);
    api.listReviews.mockResolvedValue(reviewFailure);

    await expect(loadBookingOverview(api, { history: true })).resolves.toEqual({
      ok: true,
      data: [{ booking, listing: listingFailure, review: reviewFailure }],
    });
  });

  it.each<ApiResult<Booking[]>>([
    { ok: true, data: [] },
    { ok: false, error: { code: 'NETWORK_ERROR', message: '连接失败' } },
  ])('预约为空或读取失败时不请求详情', async (bookingResult) => {
    const { api } = setup();
    api.listMyBookings.mockResolvedValue(bookingResult);

    await expect(loadBookingOverview(api, { history: true })).resolves.toEqual(bookingResult);
    expect(api.getListing).not.toHaveBeenCalled();
    expect(api.listReviews).not.toHaveBeenCalled();
  });
});
