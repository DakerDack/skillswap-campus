import { http, HttpResponse } from 'msw';
import { DEMO_USERS } from './seed';
import { createMockStore, type MockStore } from './store';
import { businessRoutes } from './business';
export function createHandlers(store: MockStore) {
  return [
    ...businessRoutes(store).map(({ method, path, resolve }) =>
      http[method]('*' + path, ({ request, params }) => {
        const user = request.headers.get('X-Demo-User');
        if (!DEMO_USERS.some((u) => u.id === user) || !user)
          return HttpResponse.json(
            { ok: false, error: { code: 'FORBIDDEN', message: '请选择有效的演示身份。' } },
            { status: 403 },
          );
        return resolve(request, user, params);
      }),
    ),
    http.all('*/api/*', () =>
      HttpResponse.json(
        { ok: false, error: { code: 'NOT_FOUND', message: 'API 路径或方法不存在。' } },
        { status: 404 },
      ),
    ),
  ];
}
export const mockStore = createMockStore();
export const handlers = createHandlers(mockStore);
