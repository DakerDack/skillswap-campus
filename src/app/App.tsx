import { Account, AccountLinks, AccountControls } from './Account';
import { accounts } from '../shared/accounts';
import { Component, lazy, Suspense, type ReactNode } from 'react';
import {
  Navigate,
  Link,
  NavLink,
  Route,
  Routes,
  matchPath,
  useLocation,
  useParams,
} from 'react-router-dom';
import { CreativeFeedback } from '../shared/ui/creative/CreativeFeedback';
import { DEMO_USERS } from '../shared/mocks/seed';
import { useSession } from '../shared/session';
import { CreativeHome } from './creative/CreativeHome';
import './creative/creative.css';
import './creative/CreativeNavigation.css';
import './creative/CreativeProfile.css';
import './creative/CreativeWorkflow.css';

const listings = () => import('../features/listings');
const ExplorePage = lazy(async () => ({ default: (await listings()).ExplorePage }));
const PublishPage = lazy(async () => ({ default: (await listings()).PublishPage }));
const ListingDetailPage = lazy(async () => ({ default: (await listings()).ListingDetailPage }));
const MyListingsPanel = lazy(async () => ({ default: (await listings()).MyListingsPanel }));
const BookingViews = lazy(() => import('./creative/BookingViews'));
const BookingRequest = lazy(async () => ({
  default: (await import('../features/booking')).BookingRequest,
}));
const BookingActions = lazy(async () => ({
  default: (await import('../features/booking')).BookingActions,
}));
const BookingDetailPage = lazy(async () => ({
  default: (await import('../features/fulfillment')).BookingDetailPage,
}));
const BookingHistoryPanel = lazy(async () => ({
  default: (await import('../features/fulfillment')).BookingHistoryPanel,
}));

class RouteBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <CreativeFeedback kind="error">
        {accounts
          ? '当前页面无法显示，请刷新重试。'
          : '当前页面无法显示。可以先访问其他页面，刷新会恢复初始演示数据。'}
        <button
          className="creative-action is-secondary"
          type="button"
          onClick={() => window.location.reload()}
        >
          <span className="creative-action-label">刷新页面</span>
          <span className="creative-reset-icon" aria-hidden="true">
            ↻
          </span>
        </button>
      </CreativeFeedback>
    );
  }
}

type PlaceholderProps = { title: string; description: string; owner?: string };

function Placeholder({ title, description, owner }: PlaceholderProps) {
  return (
    <section className="panel" aria-label={title}>
      <span className="eyebrow">PROJECT BASELINE · NOT IMPLEMENTED</span>
      <h2>{title}</h2>
      <p>{description}</p>
      {owner && <p className="owner">业务模块负责人：{owner}</p>}
      <p className="notice">本页是路由占位，尚未提供真实业务操作。</p>
    </section>
  );
}

const nav = [
  { to: '/', label: '首页', end: true },
  { to: '/explore', label: '探索技能' },
  { to: '/publish', label: '发布需求' },
  { to: '/bookings', label: '我的预约' },
  { to: '/profile', label: '个人中心' },
];

export function App() {
  const { activeUserId, setActiveUserId } = useSession();
  const { pathname, search } = useLocation();
  const next = '?next=' + encodeURIComponent(pathname + search);
  const guard = (page: ReactNode) =>
    accounts && !activeUserId ? <Navigate replace to={'/login' + next} /> : page;
  const bookingPage = ['/bookings', '/bookings/:id'].some((path) => matchPath(path, pathname));
  const creative =
    accounts ||
    bookingPage ||
    ['/', '/explore', '/publish', '/listings/:id', '/profile'].some((path) =>
      matchPath(path, pathname),
    );
  return (
    <div className={`site-shell${creative ? ' creative-preview' : ''}`}>
      <header className="site-header">
        {creative ? (
          <Link className="creative-wordmark" to="/" aria-label="SkillSwap Campus 首页">
            SKILLSWAP
            <span className="creative-connector" aria-hidden="true" />
            <small>
              CAMPUS
              <br />
              EDITION
            </small>
          </Link>
        ) : (
          <div className="brand" aria-label="SkillSwap Campus">
            ✳{' '}
            <span>
              SkillSwap <em>Campus</em>
            </span>
          </div>
        )}
        <nav className="campus-navigation" aria-label="主导航">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? 'nav-link current' : 'nav-link')}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        {accounts ? (
          <AccountLinks />
        ) : (
          <label className="user-switch">
            <span>演示身份</span>
            <select
              aria-label="演示身份"
              value={activeUserId}
              onChange={(e) => setActiveUserId(e.target.value)}
            >
              {DEMO_USERS.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.nickname}
                </option>
              ))}
            </select>
          </label>
        )}
      </header>
      <main className={bookingPage ? 'main creative-workflow-main' : 'main'}>
        <RouteBoundary key={pathname}>
          <Suspense fallback={<CreativeFeedback kind="loading">正在加载页面…</CreativeFeedback>}>
            <Routes>
              {accounts &&
                (['login', 'change', 'register', 'recover'] as const).map((mode) => (
                  <Route
                    key={mode}
                    path={'/' + mode}
                    element={<Account mode={mode} key={mode} />}
                  />
                ))}
              <Route path="/" element={<CreativeHome />} />
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/publish" element={guard(<PublishPage />)} />
              <Route path="/listings/:id" element={<ListingRoute />} />
              <Route path="/bookings" element={guard(<BookingViews />)} />
              <Route path="/bookings/:id" element={guard(<BookingRoute />)} />
              <Route path="/profile" element={guard(<Profile />)} />
              <Route
                path="*"
                element={
                  <Placeholder
                    title="404 · 页面不存在"
                    description="此路径不存在，请使用顶部导航访问已定义的页面。"
                  />
                }
              />
            </Routes>
          </Suspense>
        </RouteBoundary>
      </main>
      <footer className="site-footer">
        {creative ? (
          <>
            <div className="creative-footer-brand">
              <span>
                SKILLSWAP <i aria-hidden="true">//</i>
              </span>
            </div>
            <nav className="creative-footer-nav" aria-label="页脚导航">
              <Link to="/explore">
                继续探索 <span aria-hidden="true">↗</span>
              </Link>
              <Link to="/publish">
                发布供需 <span aria-hidden="true">↗</span>
              </Link>
              <Link to="/bookings">
                查看预约 <span aria-hidden="true">↗</span>
              </Link>
            </nav>
            <div className="creative-footer-colophon">
              <span>CAMPUS CREATIVE EDITION</span>
              {!accounts && <span>同一标签页内演示 · 刷新后恢复初始数据</span>}
            </div>
          </>
        ) : (
          'SkillSwap Campus · 三人课程项目 · 当前仅为项目骨架'
        )}
      </footer>
    </div>
  );
}

function ListingRoute() {
  const { id = '' } = useParams();
  return (
    <ListingDetailPage
      bookingRequest={
        <Suspense fallback={<CreativeFeedback kind="loading">正在加载预约表单…</CreativeFeedback>}>
          <BookingRequest listingId={id} />
        </Suspense>
      }
    />
  );
}

function BookingRoute() {
  const { id = '' } = useParams();
  return (
    <BookingDetailPage
      bookingActions={(onChanged) => (
        <Suspense fallback={<CreativeFeedback kind="loading">正在加载预约操作…</CreativeFeedback>}>
          <BookingActions bookingId={id} onChanged={onChanged} />
        </Suspense>
      )}
    />
  );
}

function Profile() {
  return (
    <div className="creative-profile">
      <header className="creative-profile-heading">
        <div>
          <h1>个人中心</h1>
        </div>
        <span className="creative-profile-mark" aria-hidden="true">
          //
        </span>
      </header>
      {accounts && <AccountControls />}
      <MyListingsPanel />
      <BookingHistoryPanel />
    </div>
  );
}
