import type { D1Database } from '@cloudflare/workers-types';
import { EXAMPLE_OWNER } from '../src/shared/contracts';
import { businessRoutes } from '../src/shared/mocks/business';
import type { MockStore } from '../src/shared/mocks/store';
import { fail, type Session } from './auth';

export async function business(db: D1Database, request: Request, user: Session) {
  const path = new URL(request.url).pathname;
  const store: MockStore = { listings: [], bookings: [], reviews: [], nextId: 1 };
  const route = businessRoutes(store).find(
    (r) =>
      r.method === request.method.toLowerCase() &&
      new RegExp('^' + r.path.replace(':id', '([^/]+)') + '$').test(path),
  );
  if (!route) return fail('接口不存在。', 404);
  const kind = path.split('/')[2] as keyof Omit<MockStore, 'nextId'>;
  // Read the revision and business rows in one transaction. Only the affected record is written.
  const [version, records] = await db.batch<{
    revision: number;
    kind: typeof kind;
    payload: string;
  }>([
    db.prepare('SELECT COALESCE(MAX(revision),0) AS revision FROM records'),
    db
      .prepare(
        "SELECT kind,payload FROM records WHERE kind=? OR ?='reviews' OR (?='bookings' AND kind='listings') ORDER BY rowid",
      )
      .bind(kind, kind, kind),
  ]);
  const revision = version.results[0].revision;
  store.nextId = revision + 1;
  for (const row of records.results) store[row.kind].push(JSON.parse(row.payload));
  if (kind === 'reviews' && request.method === 'GET') {
    const id = new URL(request.url).searchParams.get('listingId')?.trim();
    const listing = store.listings.find((item) => item.id === id);
    if (
      listing &&
      !listing.active &&
      listing.ownerId !== user?.name &&
      !store.bookings.some(
        (b) => b.listingId === id && (b.senderId === user?.name || b.receiverId === user?.name),
      )
    )
      return fail('此帖子已下架。', 403);
  }
  if (kind === 'listings' && request.method === 'GET') {
    store.listings.sort(
      (a, b) => Number(a.ownerId === EXAMPLE_OWNER) - Number(b.ownerId === EXAMPLE_OWNER),
    );
  }
  const response = await route.resolve(request, user?.name ?? '', { id: path.split('/')[3] });
  if (!response.ok || request.method === 'GET' || !user) return response;
  const item = (await response.clone().json()) as { data: { id: string } };
  const result = await db
    .prepare(
      `INSERT INTO records(id,kind,payload,revision)
 SELECT ?,?,?,? WHERE (SELECT COALESCE(MAX(revision),0) FROM records)=?
 AND EXISTS (SELECT 1 FROM sessions s JOIN accounts a ON a.name=s.name AND a.generation=s.generation WHERE s.digest=? AND s.expires>?)
 ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,revision=excluded.revision`,
    )
    .bind(
      item.data.id,
      kind,
      JSON.stringify(item.data),
      revision + 1,
      revision,
      user.digest,
      Date.now(),
    )
    .run();
  if (!result.meta.changes)
    return Response.json(
      { ok: false, error: { code: 'CONFLICT', message: '数据已发生变化，请刷新后重试。' } },
      { status: 409 },
    );
  return response;
}
