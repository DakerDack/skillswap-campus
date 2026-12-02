import { NavLink, Route, Routes, useParams } from 'react-router-dom';
import { ExplorePage, PublishPage, ListingDetailPage, MyListingsPanel } from '../features/listings';
import { BookingRequest, BookingActions } from '../features/booking';
import { BookingsPage, BookingDetailPage, BookingHistoryPanel } from '../features/fulfillment';
import { DEMO_USERS } from '../shared/mocks/seed';
import { useSession } from '../shared/session';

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

function Home() {
  return (
    <section className="hero">
      <div>
        <span className="eyebrow">SKILLSWAP CAMPUS</span>
        <h1>
          让校园里的技能，
          <br />
          成为彼此的帮助。
        </h1>
        <p>发布你能提供的技能，或正在寻找的帮助；预约互助，完成后留下真实反馈。</p>
        <div className="chips">
          <span>技能供需</span>
          <span>预约安排</span>
          <span>履约评价</span>
        </div>
      </div>
      <div className="hero-card" aria-label="项目进度">
        <span className="eyebrow">ENGINEERING STATUS</span>
        <strong>项目骨架已建立</strong>
        <p>公共接口与开发入口已准备，业务页面由三人分工实现。</p>
        <ul>
          <li>React + TypeScript + Vite</li>
          <li>路由与模块边界</li>
          <li>共享数据类型和种子数据</li>
        </ul>
      </div>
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
  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="brand" aria-label="SkillSwap Campus">
          ✳{' '}
          <span>
            SkillSwap <em>Campus</em>
          </span>
        </div>
        <nav aria-label="主导航">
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
      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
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
      <footer className="site-footer">SkillSwap Campus · 三人课程项目 · 当前仅为项目骨架</footer>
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
    <>
      <h1>个人中心</h1>
      <MyListingsPanel />
      <BookingHistoryPanel />
    </>
  );
}
