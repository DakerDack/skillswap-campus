import { Link, NavLink, Route, Routes, matchPath, useLocation, useParams } from 'react-router-dom';
import { ExplorePage, PublishPage, ListingDetailPage, MyListingsPanel } from '../features/listings';
import { BookingRequest, BookingActions } from '../features/booking';
import { BookingsPage, BookingDetailPage, BookingHistoryPanel } from '../features/fulfillment';
import { DEMO_USERS } from '../shared/mocks/seed';
import { useSession } from '../shared/session';
import { CreativeHome } from './creative/CreativeHome';
import './creative/creative.css';
import './creative/CreativeNavigation.css';
import './creative/CreativeProfile.css';
import './creative/CreativeWorkflow.css';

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
  const { pathname } = useLocation();
  const bookingPage = ['/bookings', '/bookings/:id'].some((path) => matchPath(path, pathname));
  const creative =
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
      </header>
      <main className={bookingPage ? 'main creative-workflow-main' : 'main'}>
        <Routes>
          <Route path="/" element={<CreativeHome />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/publish" element={<PublishPage />} />
          <Route path="/listings/:id" element={<ListingRoute />} />
          <Route path="/bookings" element={<BookingsPage />} />
          <Route path="/bookings/:id" element={<BookingRoute />} />
          <Route path="/profile" element={<Profile />} />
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
      </main>
      <footer className="site-footer">
        {creative ? (
          <>
            <div className="creative-footer-brand">
              <span>
                SKILLSWAP <i aria-hidden="true">//</i>
              </span>
              <p>分享一点擅长，连接一次互助。</p>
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
              <span>同一标签页内演示 · 刷新后恢复初始数据</span>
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
  return <ListingDetailPage bookingRequest={<BookingRequest listingId={id} />} />;
}

function BookingRoute() {
  const { id = '' } = useParams();
  return (
    <BookingDetailPage
      bookingActions={(onChanged) => <BookingActions bookingId={id} onChanged={onChanged} />}
    />
  );
}

function Profile() {
  return (
    <div className="creative-profile">
      <header className="creative-profile-heading">
        <div>
          <p className="creative-profile-kicker">PERSONAL SPACE / 我的校园互助</p>
          <h1>个人中心</h1>
          <p className="creative-profile-lead">管理你的技能与求助，留住每一次分享。</p>
        </div>
        <span className="creative-profile-mark" aria-hidden="true">
          //
        </span>
      </header>
      <MyListingsPanel />
      <BookingHistoryPanel />
    </div>
  );
}
