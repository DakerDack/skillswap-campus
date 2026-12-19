import type { D1Database } from '@cloudflare/workers-types';
import { compareSync, hashSync, truncates } from 'bcryptjs';

export function fail(message: string, status = 400) {
  return Response.json(
    { ok: false, error: { code: status === 400 ? 'INVALID_INPUT' : 'FORBIDDEN', message } },
    { status },
  );
}
const token = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(24)), (x) =>
    x.toString(16).padStart(2, '0'),
  ).join('');
async function digest(value: string) {
  return btoa(
    String.fromCharCode(
      ...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))),
    ),
  );
}
const lifetime = 7 * 86400;
function cookie(request: Request, value: string) {
  const secure = new URL(request.url).protocol === 'https:';
  return (
    (secure ? '__Host-' : '') +
    'skillswap=' +
    value +
    '; HttpOnly; Path=/; SameSite=Lax; Max-Age=' +
    (value ? lifetime : 0) +
    (secure ? '; Secure' : '')
  );
}
export async function session(db: D1Database, request: Request) {
  const key = cookie(request, '').split('=')[0] + '=';
  const raw = request.headers
    .get('cookie')
    ?.split(';')
    .map((x) => x.trim())
    .find((x) => x.startsWith(key))
    ?.slice(key.length);
  if (!raw) return null;
  return db
    .prepare(
      'SELECT s.digest,s.name,s.generation FROM sessions s JOIN accounts a ON a.name=s.name AND s.generation=a.generation WHERE digest=? AND expires>?',
    )
    .bind(await digest(raw), Date.now())
    .first<{ name: string; digest: string; generation: number }>();
}
export type Session = Awaited<ReturnType<typeof session>>;

async function allowed(db: D1Database, key: string, limit: number) {
  const now = Date.now();
  const row = await db
    .prepare(
      'INSERT INTO attempts VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET hits=CASE WHEN expires<=?3 THEN 1 ELSE hits+1 END, expires=CASE WHEN expires<=?3 THEN excluded.expires ELSE expires END RETURNING hits',
    )
    .bind(await digest(key), now + 600000, now)
    .first<{ hits: number }>();
  return row && row.hits <= limit;
}

export async function auth(db: D1Database, request: Request, user: Session, action: string) {
  if (request.method === 'GET' && action === 'session')
    return Response.json({ name: user?.name ?? null });
  if (request.method !== 'POST') return fail('请求方式不正确。', 405);
  if (action === 'logout') {
    if (user) await db.prepare('DELETE FROM sessions WHERE digest=?').bind(user.digest).run();
    return Response.json({ name: null }, { headers: { 'set-cookie': cookie(request, '') } });
  }
  if (!['login', 'register', 'change', 'recover'].includes(action))
    return fail('接口不存在。', 404);
  if (action === 'change' && !user) return fail('登录已过期，请重新登录。', 401);
  const data = await request.json().catch(() => null);
  if (!data) return fail('请检查表单。');
  const name =
    action === 'change'
      ? user?.name
      : typeof data.name === 'string'
        ? data.name.trim().toLowerCase()
        : '';
  const password = data.password;
  if (!name || !/^[a-z0-9_\u4e00-\u9fff]{3,18}$/.test(name))
    return fail('用户名限 3 至 18 个汉字、字母、数字或下划线。');
  if (
    typeof password !== 'string' ||
    password.length < 10 ||
    truncates(password) ||
    !password.trim() ||
    password.includes('\0')
  )
    return fail('密码至少 10 个字符，最多 72 字节。');
  const ip = request.headers.get('cf-connecting-ip') ?? 'local';
  if (!(await allowed(db, 'ip:' + ip, 60)) || !(await allowed(db, 'name:' + name, 12)))
    return fail('尝试次数过多，请 10 分钟后再试。', 429);
  const account = await db
    .prepare('SELECT password_hash,recovery_hash,generation FROM accounts WHERE name=?')
    .bind(name)
    .first<{ password_hash: string; recovery_hash: string; generation: number }>();
  let generation = account?.generation ?? 1;
  let recovery: string | undefined;
  if (action === 'login') {
    const valid = compareSync(
      password,
      account?.password_hash ?? '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    );
    if (!valid || !account) return fail('用户名或密码不正确。', 401);
  } else {
    recovery = token();
    if (action === 'register') {
      const result = await db
        .prepare('INSERT OR IGNORE INTO accounts(name,password_hash,recovery_hash) VALUES(?,?,?)')
        .bind(name, hashSync(password, 10), await digest(recovery))
        .run();
      if (!result.meta.changes) return fail('这个用户名已有人使用。', 409);
    } else {
      const proof = data.proof;
      if (
        typeof proof !== 'string' ||
        !account ||
        (action === 'change'
          ? user?.generation !== generation ||
            truncates(proof) ||
            !compareSync(proof, account.password_hash)
          : (await digest(proof.trim())) !== account.recovery_hash)
      )
        return fail(action === 'change' ? '当前密码不正确。' : '用户名或恢复码不正确。', 403);
      const updated = await db
        .prepare(
          'UPDATE accounts SET password_hash=?, recovery_hash=?,generation=generation+1 WHERE name=? AND generation=?',
        )
        .bind(hashSync(password, 10), await digest(recovery), name, generation)
        .run();
      if (!updated.meta.changes) return fail('账号有变动，请重新登录。', 409);
      generation++;
    }
  }
  const raw = token();
  const now = Date.now();
  await db.batch([
    db.prepare('DELETE FROM sessions WHERE expires<=?').bind(now),
    db.prepare('DELETE FROM attempts WHERE expires<=?').bind(now),
    db
      .prepare('INSERT INTO sessions VALUES(?,?,?,?)')
      .bind(await digest(raw), name, generation, now + lifetime * 1000),
  ]);
  return Response.json({ name, recovery }, { headers: { 'set-cookie': cookie(request, raw) } });
}
