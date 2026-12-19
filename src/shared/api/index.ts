import { accounts, sessionChanged } from '../accounts';
import { API_ERROR_CODES, type ApiResult, type SkillSwapApi, type UserId } from '../contracts';

let pageRequests: AbortController | undefined;

/** MSW 在 beforeunload 关闭当前客户端。旧文档仍可能收到响应或加载完分包。 */
export function enablePageRequests() {
  const controller = new AbortController();
  pageRequests = controller;
  window.addEventListener('beforeunload', () => controller.abort(), { once: true });
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function isEnvelope(value: unknown): value is ApiResult<unknown> {
  if (!isObject(value)) return false;
  if (value.ok === true) {
    return Object.keys(value).length === 2 && Object.hasOwn(value, 'data');
  }
  const error = value.error;
  return (
    value.ok === false &&
    Object.keys(value).length === 2 &&
    isObject(error) &&
    Object.keys(error).length === 2 &&
    typeof error.message === 'string' &&
    API_ERROR_CODES.some((code) => code === error.code)
  );
}

/** 身份在每次调用时读取；页面只处理统一结果，不直接操作 Mock 仓库。 */
export function createApi(getActorId: () => UserId): SkillSwapApi {
  async function request<T>(path: string, method = 'GET', body?: unknown): Promise<ApiResult<T>> {
    try {
      const origin = typeof window === 'undefined' ? 'http://localhost' : window.location.origin;
      const response = await fetch(`${origin}/api${path}`, {
        method,
        signal: pageRequests?.signal,
        headers: {
          ...(accounts
            ? { 'X-Account': encodeURIComponent(getActorId()) || '-' }
            : { 'X-Demo-User': getActorId() }),
          'Content-Type': 'application/json',
        },
        body: accounts && method !== 'GET' ? JSON.stringify(body ?? {}) : JSON.stringify(body),
      });
      if (accounts && response.status === 401) window.dispatchEvent(new Event(sessionChanged));
      const result: unknown = await response.json();
      if (!isEnvelope(result) || result.ok !== response.ok) throw new Error('Invalid API response');
      return result as ApiResult<T>;
    } catch {
      return { ok: false, error: { code: 'NETWORK_ERROR', message: '请求失败，请稍后重试。' } };
    }
  }

  function query(filters: object = {}) {
    const params = new URLSearchParams(
      Object.entries(filters)
        .filter(([, value]) => value !== undefined)
        .map(([key, value]) => [key, String(value)]),
    );
    return params.size ? `?${params}` : '';
  }
  const idPath = (id: string) => encodeURIComponent(id);

  return {
    listListings: (filters) => request(`/listings${query(filters)}`),
    getListing: (id) => request(`/listings/${idPath(id)}`),
    createListing: (input) => request('/listings', 'POST', input),
    updateListing: (id, input) => request(`/listings/${idPath(id)}`, 'PATCH', input),
    createBooking: (input) => request('/bookings', 'POST', input),
    respondBooking: (id, decision) =>
      request(`/bookings/${idPath(id)}/respond`, 'POST', { decision }),
    cancelBooking: (id) => request(`/bookings/${idPath(id)}/cancel`, 'POST'),
    listMyBookings: (filters) => request(`/bookings${query(filters)}`),
    getBooking: (id) => request(`/bookings/${idPath(id)}`),
    completeBooking: (id) => request(`/bookings/${idPath(id)}/complete`, 'POST'),
    createReview: (input) => request('/reviews', 'POST', input),
    listReviews: (listingId) => request(`/reviews${query({ listingId })}`),
  };
}
