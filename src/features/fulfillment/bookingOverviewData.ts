import type {
  ApiResult,
  Booking,
  BookingStatus,
  Listing,
  Review,
  SkillSwapApi,
} from '../../shared/contracts';

type OverviewApi = Pick<SkillSwapApi, 'listMyBookings' | 'getListing' | 'listReviews'>;

export interface BookingOverviewEntry {
  booking: Booking;
  listing: ApiResult<Listing>;
  review?: ApiResult<Review | undefined>;
}

const historyStatuses = new Set<BookingStatus>(['COMPLETED', 'REJECTED', 'CANCELLED']);

export async function loadBookingOverview(
  api: OverviewApi,
  { status, history = false }: { status?: BookingStatus; history?: boolean },
): Promise<ApiResult<BookingOverviewEntry[]>> {
  const result = await api.listMyBookings(status ? { status } : undefined);
  if (!result.ok) return result;

  const bookings = history
    ? result.data
        .filter((booking) => historyStatuses.has(booking.status))
        .sort((first, second) => Date.parse(second.scheduledAt) - Date.parse(first.scheduledAt))
    : result.data;
  const listings = new Map<string, Promise<ApiResult<Listing>>>();
  const reviews = new Map<string, Promise<ApiResult<Review[]>>>();

  const data = await Promise.all(
    bookings.map(async (booking) => {
      const { listingId } = booking;
      const listingRequest = listings.get(listingId) ?? api.getListing(listingId);
      listings.set(listingId, listingRequest);

      if (!history || booking.status !== 'COMPLETED') {
        return { booking, listing: await listingRequest };
      }

      const reviewRequest = reviews.get(listingId) ?? api.listReviews(listingId);
      reviews.set(listingId, reviewRequest);
      const [listing, reviewResult] = await Promise.all([listingRequest, reviewRequest]);
      const review = reviewResult.ok
        ? {
            ok: true as const,
            data: reviewResult.data.find((item) => item.bookingId === booking.id),
          }
        : reviewResult;

      return { booking, listing, review };
    }),
  );
  return { ok: true, data };
}
