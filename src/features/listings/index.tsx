import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import type {
  ApiResult,
  Listing,
  ListingFilters,
  ListingKind,
  Review,
} from '../../shared/contracts';
import { useApi, useSession } from '../../shared/session';
import { CreativeFeedback } from '../../shared/ui/creative/CreativeFeedback';
import { DEMO_USERS } from '../../shared/mocks/seed';
import { ListingForm } from './ListingForm';
import { CategoryInput } from './CategoryInput';
import { explorePositions, readExploreFilters } from './exploreNavigation';
import { FlipSkill, listingArtwork } from '../../shared/ui/creative/FlipSkill';
import { PosterImage } from '../../shared/ui/creative/PosterImage';
import './listings.css';
import './creative-explore.css';
import './creative-listing-pages.css';

const nickname = (id: string) => DEMO_USERS.find((user) => user.id === id)?.nickname ?? id;
const kindLabel = (kind: ListingKind) => (kind === 'offer' ? '提供技能' : '寻求帮助');

function ListingCard({ listing, index }: { listing: Listing; index: number }) {
  return (
    <article className="listing-card creative-own-card" aria-label={listing.title}>
      <span className="creative-own-index" aria-hidden="true">
        {String(index).padStart(2, '0')}
      </span>
      <div className="creative-own-copy">
        <div className="listing-card-top">
          <span className="listing-kind" data-kind={listing.kind}>
            {kindLabel(listing.kind)}
          </span>
          <span className="listing-status" data-active={listing.active}>
            {listing.active ? '已上架' : '已下架'}
          </span>
        </div>
        <h3>{listing.title}</h3>
        <p className="listing-description">{listing.description}</p>
        <div className="listing-card-meta">
          <span>{listing.category}</span>
          <span>{nickname(listing.ownerId)}</span>
        </div>
      </div>
      <Link className="creative-detail-link" to={`/listings/${listing.id}`}>
        查看详情 <span aria-hidden="true">↗</span>
      </Link>
    </article>
  );
}

function ListingsResults({
  filters = {},
  own = false,
  editorial = false,
  origin,
  onOpen,
  onReady,
}: {
  filters?: ListingFilters;
  own?: boolean;
  editorial?: boolean;
  origin?: { key: string; search: string; applied: boolean };
  onOpen?: (listingId: string) => void;
  onReady?: () => void;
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
  useEffect(() => {
    if (!editorial || !result?.ok || !onReady) return;
    const frame = requestAnimationFrame(onReady);
    return () => cancelAnimationFrame(frame);
  }, [editorial, result, onReady]);
  const linkProps = (listingId: string) => ({
    id: `explore-link-${listingId}`,
    state: origin ? { fromExplore: origin } : undefined,
    onClick: () => onOpen?.(listingId),
  });
  if (!result) return <CreativeFeedback kind="loading">正在加载…</CreativeFeedback>;
  if (!result.ok)
    return (
      <CreativeFeedback kind="error" onRetry={() => setAttempt((value) => value + 1)}>
        {result.error.message}
      </CreativeFeedback>
    );
  if (!result.data.length)
    return (
      <CreativeFeedback kind="empty">
        {own ? '你还没有发布帖子。' : '没有符合条件的帖子，试试调整筛选条件。'}
      </CreativeFeedback>
    );
  // 沿用当前筛选结果的顺序，优先各呈现一条供给/求助；每条只属于一个区域。
  const featured = result.data.slice(0, 2);
  if (featured.length === 2 && featured[0].kind === featured[1].kind) {
    const otherKind = result.data.find((listing) => listing.kind !== featured[0].kind);
    if (otherKind) featured[1] = otherKind;
  }
  const remaining = result.data.filter(
    (listing) => !featured.some((item) => item.id === listing.id),
  );
  return (
    <>
      {!editorial && (
        <p className="listings-lead">
          共 {result.data.length} 条{own ? '我的发布（包含下架）' : '上架帖子'}
        </p>
      )}
      {editorial ? (
        <div className="creative-explore-content">
          <div className="creative-results-caption">
            <div className="creative-results-summary">
              <p>
                共 <strong>{result.data.length}</strong> 条上架帖子
              </p>
            </div>
          </div>
          <div className="creative-feature-grid" data-count={featured.length}>
            {featured.map((listing, index) => (
              <FlipSkill
                key={listing.id}
                listing={listing}
                index={index + 1}
                detailLinkProps={linkProps(listing.id)}
              />
            ))}
          </div>
          {remaining.length > 0 && (
            <section className="creative-remaining" aria-label="更多供需">
              <header>
                <h3>
                  KEEP EXPLORING<span>继续浏览</span>
                </h3>
                <span>其余 {remaining.length} 条供需</span>
              </header>
              <div className="creative-results-list">
                {remaining.map((listing, index) => (
                  <article key={listing.id} aria-label={listing.title}>
                    <span className="creative-index-number">
                      {String(index + featured.length + 1).padStart(2, '0')}
                    </span>
                    <span className="creative-index-kind" data-kind={listing.kind}>
                      {kindLabel(listing.kind)}
                    </span>
                    <span className="creative-index-thumb" aria-hidden="true">
                      {listingArtwork(listing) === 'type' ? (
                        <span>{listing.category}</span>
                      ) : (
                        <PosterImage
                          art={
                            listingArtwork(listing) as Exclude<
                              ReturnType<typeof listingArtwork>,
                              'type'
                            >
                          }
                          thumbnail
                        />
                      )}
                    </span>
                    <div className="creative-index-copy">
                      <h3>{listing.title}</h3>
                      <p>{listing.description}</p>
                      <span>
                        {listing.category} / {nickname(listing.ownerId)}
                      </span>
                    </div>
                    <Link
                      {...linkProps(listing.id)}
                      className="creative-detail-link"
                      to={`/listings/${listing.id}`}
                    >
                      查看详情 <span aria-hidden="true">↗</span>
                    </Link>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="listings-grid">
          {result.data.map((listing, index) => (
            <ListingCard key={listing.id} listing={listing} index={index + 1} />
          ))}
        </div>
      )}
    </>
  );
}

export function ExplorePage() {
  const { activeUserId } = useSession();
  const location = useLocation();
  const [, setSearchParams] = useSearchParams();
  const filters = readExploreFilters(location.search);
  const initialDraft = {
    kind: filters.kind ?? '',
    category: filters.category ?? '',
    query: filters.query ?? '',
  };
  const [draftEdit, setDraftEdit] = useState<{
    key: string;
    values: { kind: string; category: string; query: string };
    pendingSearch?: string;
  }>({ key: location.key, values: initialDraft });
  if (draftEdit.key !== location.key) {
    // 自己应用/清空后的导航不覆盖随后立即发生的输入；后退等外部导航从网址恢复。
    setDraftEdit({
      key: location.key,
      values: draftEdit.pendingSearch === location.search ? draftEdit.values : initialDraft,
    });
  }
  const draft = draftEdit.values;
  const setDraft = (values: typeof draftEdit.values) =>
    setDraftEdit((previous) => ({ ...previous, values }));
  const hasApplied = Boolean(location.search || location.state?.exploreApplied);
  const restoredKey = useRef('');
  const restorePosition = useCallback(() => {
    if (restoredKey.current === location.key) return;
    const saved = explorePositions.get(location.state?.restoreExploreKey ?? location.key);
    if (!saved) return;
    const link = document.getElementById(`explore-link-${saved.listingId}`);
    if (!link) return;
    restoredKey.current = location.key;
    link.focus({ preventScroll: true });
    window.scrollTo(0, saved.scrollY);
  }, [location.key, location.state]);
  const pending =
    draft.kind !== (filters.kind ?? '') ||
    draft.category.trim() !== (filters.category ?? '') ||
    draft.query.trim() !== (filters.query ?? '');
  function apply(event: FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (draft.kind) params.set('kind', draft.kind);
    if (draft.category.trim()) params.set('category', draft.category.trim());
    if (draft.query.trim()) params.set('q', draft.query.trim());
    setDraftEdit((previous) => ({
      ...previous,
      pendingSearch: params.size ? `?${params}` : '',
    }));
    setSearchParams(params, { state: { exploreApplied: true } });
  }
  return (
    <section className="listings creative-explore" aria-label="探索技能">
      <header className="listings-heading">
        <div>
          <h2 className="creative-explore-title" aria-label="探索技能">
            <span>EXPLORE</span>
            <em>SKILLS.</em>
          </h2>
        </div>
        <div className="creative-explore-note">
          <Link className="creative-action is-publish" to="/publish">
            <span className="creative-action-label">发布技能或需求</span>
            <span className="creative-action-icon" aria-hidden="true">
              ↗
            </span>
          </Link>
        </div>
      </header>
      <form className="listings-filters" aria-label="筛选帖子" onSubmit={apply}>
        <div className="creative-filter-controls">
          <label className="listings-field creative-filter-search">
            关键词
            <span className="creative-filter-input">
              <span className="creative-search-icon" aria-hidden="true" />
              <input
                type="search"
                value={draft.query}
                onChange={(event) => setDraft({ ...draft, query: event.target.value })}
              />
            </span>
          </label>
          <div className="listings-field creative-filter-kind">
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
          <div className="listings-field creative-filter-category">
            <label htmlFor="listings-category-filter">分类</label>
            <CategoryInput
              key={location.key}
              id="listings-category-filter"
              emptyLabel="全部分类"
              value={draft.category}
              onChange={(category) => setDraft({ ...draft, category })}
            />
          </div>
          <div className="listings-actions creative-filter-actions">
            <button className="listings-button creative-action is-primary" type="submit">
              <span className="creative-action-label">应用筛选</span>
              <span className="creative-action-icon" aria-hidden="true">
                ↗
              </span>
            </button>
            <button
              className="listings-button creative-action is-secondary"
              type="button"
              onClick={() => {
                setDraftEdit((previous) => ({
                  ...previous,
                  values: { kind: '', category: '', query: '' },
                  pendingSearch: '',
                }));
                setSearchParams({}, { state: { exploreApplied: false } });
              }}
            >
              <span className="creative-reset-icon" aria-hidden="true">
                ↺
              </span>
              <span className="creative-action-label">清空筛选</span>
            </button>
          </div>
        </div>
        <div className="creative-filter-receipt" data-pending={pending}>
          <p role="status">
            <span className="creative-filter-signal" aria-hidden="true">
              {pending ? '○' : '✓'}
            </span>
            {pending ? '条件待应用' : hasApplied ? '筛选已应用' : '浏览全部供需'}
          </p>
          <div className="creative-filter-tags" role="group" aria-label="当前已应用条件">
            <span>{filters.kind ? kindLabel(filters.kind) : '全部类型'}</span>
            {filters.category && <span>分类 / {filters.category}</span>}
            {filters.query && <span>关键词 / {filters.query}</span>}
          </div>
        </div>
      </form>
      <ListingsResults
        key={`${activeUserId}:${JSON.stringify(filters)}`}
        filters={filters}
        editorial
        origin={{ key: location.key, search: location.search, applied: hasApplied }}
        onOpen={(listingId) =>
          explorePositions.set(location.key, { listingId, scrollY: window.scrollY })
        }
        onReady={restorePosition}
      />
    </section>
  );
}

export function PublishPage() {
  const { activeUserId } = useSession();
  const api = useApi();
  const navigate = useNavigate();
  return (
    <section
      className="listings creative-listing-page creative-listing-publish"
      aria-label="发布技能或需求"
    >
      <header className="listings-heading">
        <div>
          <p className="creative-listing-kicker" aria-hidden="true">
            POST A <em>POSSIBILITY.</em>
          </p>
          <h2>发布技能或需求</h2>
        </div>
        <Link className="creative-detail-link" to="/explore">
          返回探索 <span aria-hidden="true">↗</span>
        </Link>
      </header>
      <div className="creative-publish-layout">
        <div className="creative-publish-form">
          <ListingForm
            key={activeUserId}
            onSubmit={(input) => api.createListing(input)}
            onSaved={(listing) =>
              navigate(`/listings/${listing.id}`, {
                state: { listingMessage: '帖子发布成功。', actorId: activeUserId },
              })
            }
          />
        </div>
      </div>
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
  const artwork = listing ? listingArtwork(listing) : 'type';
  return (
    <section
      className="listings creative-listing-page creative-listing-detail-page"
      aria-label="技能信息详情"
    >
      <header className="listings-heading">
        <div>
          <p className="creative-listing-kicker" aria-hidden="true">
            THE <em>DETAILS.</em>
          </p>
          <h2>技能信息详情</h2>
        </div>
        <Link
          className="creative-detail-link"
          to={{ pathname: '/explore', search: location.state?.fromExplore?.search ?? '' }}
          state={{
            restoreExploreKey: location.state?.fromExplore?.key,
            exploreApplied: location.state?.fromExplore?.applied,
          }}
        >
          返回探索 <span aria-hidden="true">↗</span>
        </Link>
      </header>
      {!result ? (
        <CreativeFeedback kind="loading">正在加载…</CreativeFeedback>
      ) : !result.ok ? (
        <CreativeFeedback kind="error" onRetry={() => setAttempt((value) => value + 1)}>
          {result.error.message}
        </CreativeFeedback>
      ) : (
        listing && (
          <>
            {notice && <CreativeFeedback kind="success">{notice}</CreativeFeedback>}
            <div className="creative-listing-overview">
              <article className="listing-detail creative-listing-sheet">
                <div className="listing-card-top">
                  <span className="listing-kind" data-kind={listing.kind}>
                    {kindLabel(listing.kind)}
                  </span>
                  <span className="listing-status" data-active={listing.active}>
                    {listing.active ? '已上架' : '已下架'}
                  </span>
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
                <div className="creative-listing-description">
                  <h4 className="creative-listing-section-label">
                    <span aria-hidden="true">01 /</span> 互助说明
                  </h4>
                  <p className="listing-description">{listing.description}</p>
                </div>
                {own && !editing && (
                  <div className="listings-actions">
                    <button
                      ref={editButton}
                      className="creative-action is-primary"
                      type="button"
                      disabled={changing}
                      onClick={() => {
                        setEditing(true);
                        setNotice('');
                        setError('');
                      }}
                    >
                      <span className="creative-action-label">编辑帖子</span>
                      <span className="creative-action-icon" aria-hidden="true">
                        ↗
                      </span>
                    </button>
                    <button
                      className="creative-action is-secondary"
                      type="button"
                      disabled={changing}
                      onClick={() => void toggle(listing)}
                    >
                      <span className="creative-reset-icon" aria-hidden="true">
                        ↻
                      </span>
                      <span className="creative-action-label">
                        {changing ? '正在更新…' : listing.active ? '下架帖子' : '上架帖子'}
                      </span>
                    </button>
                  </div>
                )}
                {error && (
                  <CreativeFeedback kind="error" onRetry={() => void toggle(listing)}>
                    {error}
                  </CreativeFeedback>
                )}
              </article>
              <figure className="creative-listing-art" data-art={artwork}>
                {artwork === 'photo' ? (
                  <>
                    <span className="creative-listing-art-title" aria-hidden="true">
                      A NEW
                      <br />
                      FOCUS.
                    </span>
                    <PosterImage art="photo" />
                  </>
                ) : artwork === 'code' ? (
                  <>
                    <span className="creative-listing-art-title" aria-hidden="true">
                      HELLO,
                      <br />
                      WORLD.
                    </span>
                    <PosterImage art="code" />
                  </>
                ) : artwork !== 'type' ? (
                  <>
                    <span className="creative-listing-art-title" aria-hidden="true">
                      {listing.category}
                    </span>
                    <PosterImage art={artwork} className="creative-listing-theme-image" />
                  </>
                ) : (
                  <div className="creative-listing-type-art" aria-hidden="true">
                    <span>↗</span>
                    <strong>{listing.category}</strong>
                  </div>
                )}
                <figcaption>
                  {artwork === 'type' ? '分类' : '编辑配图'} / {listing.category}
                </figcaption>
              </figure>
            </div>
            {own && editing && (
              <div className="creative-listing-edit">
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
              </div>
            )}
            {!listing.active && (
              <CreativeFeedback kind="empty">
                帖子已下架，其他同学无法新建预约；已有预约不受影响。
              </CreativeFeedback>
            )}
            {!own && listing.active && bookingRequest}
            {own && (
              <p className="listings-lead creative-listing-owner-note">
                这是你的帖子，不能预约自己的帖子。
              </p>
            )}
            <section className="listing-reviews creative-listing-reviews" aria-label="帖子评价">
              <header className="creative-listing-reviews-heading">
                <h3>同学评价</h3>
              </header>
              {!reviews ? (
                <CreativeFeedback kind="loading">正在加载评价…</CreativeFeedback>
              ) : !reviews.ok ? (
                <CreativeFeedback
                  kind="error"
                  onRetry={() => setReviewAttempt((value) => value + 1)}
                >
                  {reviews.error.message}
                </CreativeFeedback>
              ) : !reviews.data.length ? (
                <CreativeFeedback kind="empty">暂时没有评价。</CreativeFeedback>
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
    <section className="listings creative-listing-page creative-own-listings" aria-label="我的发布">
      <header className="listings-heading">
        <div>
          <p className="creative-listing-kicker" aria-hidden="true">
            YOUR <em>BOARD.</em>
          </p>
          <h2>我的发布</h2>
        </div>
        <Link className="creative-action is-primary" to="/publish">
          <span className="creative-action-label">发布技能或需求</span>
          <span className="creative-action-icon" aria-hidden="true">
            ↗
          </span>
        </Link>
      </header>
      <ListingsResults key={activeUserId} filters={{ ownerId: activeUserId }} own />
    </section>
  );
}
