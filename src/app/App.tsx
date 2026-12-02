import { useState } from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';
import { DEMO_USERS } from '../shared/mocks/seed';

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
        <span className="eyebrow">SKILLSWAP CAMPUS · V0.1 SCAFFOLD</span>
        <h1>让校园里的技能，<br />成为彼此的帮助。</h1>
        <p>发布你能提供的技能，或正在寻找的帮助；预约互助，完成后留下真实反馈。</p>
        <div className="chips"><span>技能供需</span><span>预约安排</span><span>履约评价</span></div>
      </div>
      <div className="hero-card" aria-label="项目进度">
        <span className="eyebrow">ENGINEERING STATUS</span>
        <strong>项目骨架已建立</strong>
        <p>业务功能待 Codex 审查与三人分工实现。</p>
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
  const [activeUserId, setActiveUserId] = useState(DEMO_USERS[0].id);
  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="brand" aria-label="SkillSwap Campus">✳ <span>SkillSwap <em>Campus</em></span></div>
        <nav aria-label="主导航">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => isActive ? 'nav-link current' : 'nav-link'}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <label className="user-switch">
          <span>演示身份</span>
          <select aria-label="演示身份" value={activeUserId} onChange={(e) => setActiveUserId(e.target.value)}>
            {DEMO_USERS.map((user) => <option key={user.id} value={user.id}>{user.nickname}</option>)}
          </select>
        </label>
      </header>
      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Placeholder title="探索技能" description="技能提供与求助列表、筛选与详情入口将在这里实现。" owner="A" />} />
          <Route path="/publish" element={<Placeholder title="发布技能或需求" description="发布、编辑及表单输入校验将在这里实现。" owner="A" />} />
          <Route path="/listings/:id" element={<Placeholder title="技能信息详情" description="技能详情与预约入口将在这里实现。" owner="A / B（通过契约衔接）" />} />
          <Route path="/bookings" element={<Placeholder title="我的预约" description="预约申请、状态展示和历史记录入口将在这里实现。" owner="B / C" />} />
          <Route path="/bookings/:id" element={<Placeholder title="预约详情" description="接受、取消、履约确认及评价将在这里实现。" owner="B / C" />} />
          <Route path="/profile" element={<Placeholder title="个人中心" description="演示身份、我的发布和我的互助记录将在这里汇总。" owner="A / C" />} />
          <Route path="*" element={<Placeholder title="404 · 页面不存在" description="此路径不存在，请使用顶部导航访问已定义的页面。" />} />
        </Routes>
      </main>
      <footer className="site-footer">SkillSwap Campus · 三人课程项目 · 当前仅为项目骨架</footer>
    </div>
  );
}
