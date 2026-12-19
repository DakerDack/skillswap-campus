import type { D1Database } from '@cloudflare/workers-types';
import { auth, fail, session } from '../../server/auth';
import { business } from '../../server/business';

async function handle(request: Request, db: D1Database) {
  const url = new URL(request.url);
  if (!db) return fail('账号服务尚未配置，请联系管理员。', 503);
  if (request.method !== 'GET') {
    if (
      request.headers.get('origin') !== url.origin ||
      request.headers.get('content-type')?.split(';')[0] !== 'application/json'
    )
      return fail('请在本站操作。', 403);
    if (
      !request.headers.has('content-length') ||
      Number(request.headers.get('content-length')) > 16384
    )
      return fail('请缩短提交内容。', 413);
  }
  const user = await session(db, request);
  const actor = user?.name ?? '';
  if (
    (request.method !== 'GET' || url.pathname !== '/api/auth/session') &&
    request.headers.get('X-Account') !== (encodeURIComponent(actor) || '-')
  )
    return fail('登录身份已变更，请刷新。', 401);
  if (url.pathname.startsWith('/api/auth/')) return auth(db, request, user, url.pathname.slice(10));
  if (
    !user &&
    (request.method !== 'GET' || !/^\/api\/(listings(\/[^/]+)?|reviews)$/.test(url.pathname))
  )
    return fail('请先登录。', 401);
  return business(db, request, user);
}
export async function onRequest({ request, env }: { request: Request; env: { DB: D1Database } }) {
  let response;
  try {
    response = await handle(request, env.DB);
  } catch {
    response = fail('服务暂时不可用，请稍后重试。', 503);
  }
  response.headers.set('Cache-Control', 'private, no-store');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  return response;
}
