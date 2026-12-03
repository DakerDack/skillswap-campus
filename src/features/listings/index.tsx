import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import type {
  ApiResult,
  Listing,
  ListingFilters,
  ListingKind,
  Review,
} from '../../shared/contracts';
import { useApi, useSession } from '../../shared/session';
import { Feedback } from '../../shared/ui/Feedback';
import { DEMO_USERS } from '../../shared/mocks/seed';
import { ListingForm } from './ListingForm';
import './listings.css';

const nickname = (id: string) => DEMO_USERS.find((user) => user.id === id)?.nickname ?? id;
const kindLabel = (kind: ListingKind) => (kind === 'offer' ? '提供技能' : '寻求帮助');

function ListingCard({ listing }: { listing: Listing }) {
  return (
    <article className="listing-card" aria-label={listing.title}>
      <div className="listing-card-top">
        <span className="listing-kind" data-kind={listing.kind}>
          {kindLabel(listing.kind)}
        </span>
        <span className="listing-status">{listing.active ? '已上架' : '已下架'}</span>
      </div>
      <h3>{listing.title}</h3>
      <p className="listing-description">{listing.description}</p>
      <div className="listing-card-meta">
        <span>{listing.category}</span>
        <span>{nickname(listing.ownerId)}</span>
      </div>
      <Link className="listings-button is-secondary" to={`/listings/${listing.id}`}>
        查看详情
      </Link>
    </article>
  );
}

function ListingsResults({
  filters = {},
  own = false,
}: {
  filters?: ListingFilters;
  own?: boolean;
}) {
  const api = useApi();
  const { kind, category, query, ownerId } = filters;
  const [result, setResult] = useState<ApiResult<Listing[]>>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let current = true;
    setResult(undefined);
    void api.listListings({ kind, category, query, ownerId }).then((response) => {
      if (current) setResult(response);
    });
    return () => {
      current = false;
    };
  }, [api, kind, category, query, ownerId, attempt]);
  if (!result) return <Feedback kind="loading">正在加载…</Feedback>;
  if (!result.ok)
    return (
      <Feedback kind="error" onRetry={() => setAttempt((value) => value + 1)}>
        {result.error.message}
      </Feedback>
    );
  if (!result.data.length)
    return (
      <Feedback kind="empty">
        {own ? '你还没有发布帖子。' : '没有符合条件的帖子，试试调整筛选条件。'}
      </Feedback>
    );
  return (
    <>
      <p className="listings-lead">
        共 {result.data.length} 条{own ? '我的发布（包含下架）' : '上架帖子'}
      </p>
      <div className="listings-grid">
        {result.data.map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
      </div>
    </>
  );
}

export function ExplorePage() {
  const { activeUserId } = useSession();
  const [draft, setDraft] = useState({ kind: '', category: '', query: '' });
  const [filters, setFilters] = useState<ListingFilters>({});
  function apply(event: FormEvent) {
    event.preventDefault();
    setFilters({
      kind: draft.kind ? (draft.kind as ListingKind) : undefined,
      category: draft.category.trim() || undefined,
      query: draft.query.trim() || undefined,
    });
  }
  return (
    <section className="listings" aria-label="探索技能">
      <header className="listings-heading">
        <div>
          <h2>探索技能</h2>
          <p className="listings-lead">发现校园里的技能，找到你需要的帮助。</p>
        </div>
        <Link className="listings-button" to="/publish">
          发布技能或需求
        </Link>
      </header>
      <form className="listings-filters" aria-label="筛选帖子" onSubmit={apply}>
        <label className="listings-field">
          关键词
          <input
            type="search"
            value={draft.query}
            onChange={(event) => setDraft({ ...draft, query: event.target.value })}
          />
        </label>
        <div className="listings-field">
          <label htmlFor="listings-kind-filter">供需类型</label>
          <select
            id="listings-kind-filter"
            value={draft.kind}
            onChange={(event) => setDraft({ ...draft, kind: event.target.value })}
          >
            <option value="">全部</option>
            <option value="offer">提供技能</option>
            <option value="need">寻求帮助</option>
          </select>
        </div>
        <label className="listings-field">
          分类
          <input
            type="text"
            placeholder="例如：摄影（精确匹配）"
            value={draft.category}
            onChange={(event) => setDraft({ ...draft, category: event.target.value })}
          />
        </label>
        <div className="listings-actions">
          <button className="listings-button" type="submit">
            应用筛选
          </button>
          <button
            className="listings-button is-secondary"
            type="button"
            onClick={() => {
              setDraft({ kind: '', category: '', query: '' });
              setFilters({});
            }}
          >
            清空筛选
          </button>
        </div>
      </form>
      <ListingsResults key={`${activeUserId}:${JSON.stringify(filters)}`} filters={filters} />
    </section>
  );
}

export function PublishPage() {
  const { activeUserId } = useSession();
  const api = useApi();
  const navigate = useNavigate();
  return (
    <section className="listings" aria-label="发布技能或需求">
      <header className="listings-heading">
        <div>
          <h2>发布技能或需求</h2>
          <p className="listings-lead">
            写清你能提供什么，或需要怎样的帮助。当前身份：{nickname(activeUserId)}
          </p>
        </div>
        <Link className="listings-button is-secondary" to="/explore">
          返回探索
        </Link>
      </header>
      <ListingForm
        key={activeUserId}
        onSubmit={(input) => api.createListing(input)}
        onSaved={(listing) =>
          navigate(`/listings/${listing.id}`, {
            state: { listingMessage: '帖子发布成功。', actorId: activeUserId },
          })
        }
      />
    </section>
  );
}

export function ListingDetailPage({ bookingRequest }: { bookingRequest: ReactNode }) {
  const { id = '' } = useParams();
  const { activeUserId } = useSession();
  return <ListingDetail key={`${activeUserId}:${id}`} id={id} bookingRequest={bookingRequest} />;
}

function ListingDetail({ id, bookingRequest }: { id: string; bookingRequest: ReactNode }) {
  const api = useApi();
  const { activeUserId } = useSession();
  const location = useLocation();
  const [result, setResult] = useState<ApiResult<Listing>>();
  const [reviews, setReviews] = useState<ApiResult<Review[]>>();
  const [attempt, setAttempt] = useState(0);
  const [reviewAttempt, setReviewAttempt] = useState(0);
  const [editing, setEditing] = useState(false);
  const [changing, setChanging] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState<string>(
    location.state?.actorId === activeUserId && typeof location.state?.listingMessage === 'string'
      ? location.state.listingMessage
      : '',
  );
  const busy = useRef(false);
  const mounted = useRef(true);
  const editButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!editing) editButton.current?.focus();
  }, [editing]);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    let current = true;
    setResult(undefined);
    void api.getListing(id).then((response) => {
      if (current) setResult(response);
    });
    return () => {
      current = false;
    };
  }, [api, id, attempt]);
  useEffect(() => {
    let current = true;
    setReviews(undefined);
    void api.listReviews(id).then((response) => {
      if (current) setReviews(response);
    });
    return () => {
      current = false;
    };
  }, [api, id, reviewAttempt]);

  async function toggle(listing: Listing) {
    if (busy.current) return;
    busy.current = true;
    setChanging(true);
    setError('');
    setNotice('');
    const response = await api.updateListing(listing.id, { active: !listing.active });
    busy.current = false;
    if (!mounted.current) return;
    setChanging(false);
    if (response.ok) {
      setResult(response);
      setNotice(response.data.active ? '帖子已上架。' : '帖子已下架，已有预约不受影响。');
    } else setError(response.error.message);
  }

  const listing = result?.ok ? result.data : undefined;
  const own = listing?.ownerId === activeUserId;
  return (
    <section className="listings" aria-label="技能信息详情">
      <header className="listings-heading">
        <h2>技能信息详情</h2>
        <Link className="listings-button is-secondary" to="/explore">
          返回探索
        </Link>
      </header>
      {!result ? (
        <Feedback kind="loading">正在加载…</Feedback>
      ) : !result.ok ? (
        <Feedback kind="error" onRetry={() => setAttempt((value) => value + 1)}>
          {result.error.message}
        </Feedback>
      ) : (
        listing && (
          <>
            {notice && <Feedback kind="success">{notice}</Feedback>}
            <article className="listing-detail">
              <div className="listing-card-top">
                <span className="listing-kind" data-kind={listing.kind}>
                  {kindLabel(listing.kind)}
                </span>
                <span className="listing-status">{listing.active ? '已上架' : '已下架'}</span>
              </div>
              <h3>{listing.title}</h3>
              <dl className="listing-facts">
                <div>
                  <dt>分类</dt>
                  <dd>{listing.category}</dd>
                </div>
                <div>
                  <dt>发布者</dt>
                  <dd>{nickname(listing.ownerId)}</dd>
                </div>
              </dl>
              <p className="listing-description">{listing.description}</p>
              {own && !editing && (
                <div className="listings-actions">
                  <button
                    ref={editButton}
                    className="listings-button"
                    type="button"
                    disabled={changing}
                    onClick={() => {
                      setEditing(true);
                      setNotice('');
                      setError('');
                    }}
                  >
                    编辑帖子
                  </button>
                  <button
                    className="listings-button is-secondary"
                    type="button"
                    disabled={changing}
                    onClick={() => void toggle(listing)}
                  >
                    {changing ? '正在更新…' : listing.active ? '下架帖子' : '上架帖子'}
                  </button>
                </div>
              )}
              {error && (
                <Feedback kind="error" onRetry={() => void toggle(listing)}>
                  {error}
                </Feedback>
              )}
            </article>
            {own && editing && (
              <ListingForm
                initial={listing}
                onSubmit={({ title, category, description }) =>
                  api.updateListing(id, { title, category, description })
                }
                onSaved={(saved) => {
                  setResult({ ok: true, data: saved });
                  setEditing(false);
                  setNotice('修改已保存。');
                }}
                onCancel={() => setEditing(false)}
              />
            )}
            {!listing.active && (
              <Feedback kind="empty">帖子已下架，其他同学无法新建预约；已有预约不受影响。</Feedback>
            )}
            {!own && listing.active && bookingRequest}
            {own && <p className="listings-lead">这是你的帖子，不能预约自己的帖子。</p>}
            <section className="listing-reviews" aria-label="帖子评价">
              <h3>同学评价</h3>
              {!reviews ? (
                <Feedback kind="loading">正在加载评价…</Feedback>
              ) : !reviews.ok ? (
                <Feedback kind="error" onRetry={() => setReviewAttempt((value) => value + 1)}>
                  {reviews.error.message}
                </Feedback>
              ) : !reviews.data.length ? (
                <Feedback kind="empty">暂时没有评价。</Feedback>
              ) : (
                <ul className="listing-review-list">
                  {reviews.data.map((review) => (
                    <li key={review.id}>
                      <strong>
                        {nickname(review.authorId)} · {review.rating} / 5 分
                      </strong>
                      <p className="listing-description">{review.comment}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )
      )}
    </section>
  );
}

export function MyListingsPanel() {
  const { activeUserId } = useSession();
  return (
    <section className="listings" aria-label="我的发布">
      <header className="listings-heading">
        <div>
          <h2>我的发布</h2>
          <p className="listings-lead">{nickname(activeUserId)}的技能与求助，包含已下架帖子。</p>
        </div>
        <Link className="listings-button" to="/publish">
          发布技能或需求
        </Link>
      </header>
      <ListingsResults key={activeUserId} filters={{ ownerId: activeUserId }} own />
    </section>
  );
}
