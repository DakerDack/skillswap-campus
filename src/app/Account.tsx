import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useSession } from '../shared/session';
import { accountRequest } from '../shared/accounts';
import './account.css';

const titles = { login: '登录', register: '注册', change: '修改密码', recover: '找回密码' };
type Mode = keyof typeof titles;

function announce() {
  try {
    localStorage.setItem('skillswap-account-change', String(Date.now()));
  } catch {
    /* 禁用本地存储时，服务端仍会拒绝旧身份。 */
  }
}
export function AccountLinks() {
  const { activeUserId } = useSession();
  const { pathname, search } = useLocation();
  const next = Object.hasOwn(titles, pathname.slice(1))
    ? search
    : '?next=' + encodeURIComponent(pathname + search);
  return (
    <div className="account-links">
      {activeUserId ? (
        <Link to="/profile" title={activeUserId}>
          @{activeUserId}
        </Link>
      ) : (
        <>
          <Link to={'/login' + next}>登录</Link>
          <Link to={'/register' + next}>注册</Link>
        </>
      )}
    </div>
  );
}
export function AccountControls() {
  const { activeUserId } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function logout() {
    setBusy(true);
    try {
      await accountRequest('logout', activeUserId, {});
      announce();
      window.location.replace('/');
    } catch {
      setError('退出失败，请重试。');
      setBusy(false);
    }
  }
  return (
    <section className="account-controls" aria-label="账号管理">
      <strong>@{activeUserId}</strong>
      <Link to="/change">修改密码</Link>
      <button disabled={busy} onClick={logout}>
        退出登录
      </button>
      {error && <span role="alert">{error}</span>}
    </section>
  );
}
export function Account({ mode }: { mode: Mode }) {
  const { activeUserId } = useSession();
  const { pathname, search } = useLocation();
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);
  const next = new URLSearchParams(search).get('next') || '';
  const destination =
    /^\/(?:explore|publish|profile|change|listings\/[\w-]+|bookings(?:\/[\w-]+)?)?(?:\?.*)?$/.test(
      next,
    )
      ? next
      : '/profile';
  const login = mode === 'login',
    change = mode === 'change';
  if (activeUserId && !change && !code) return <Navigate replace to={destination} />;
  if (!activeUserId && change) return <Navigate replace to="/login?next=%2Fchange" />;
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setError('');
    if (!login && data.password !== data.confirm) return setError('两次密码不一致，请重新输入。');
    setBusy(true);
    try {
      const response = await accountRequest(mode, activeUserId, {
        name: data.name,
        password: data.password,
        proof: data.proof,
      });
      announce();
      if (response.recovery) setCode(response.recovery);
      else window.location.replace(destination);
    } catch (err) {
      setError(
        err instanceof Error && !(err instanceof TypeError) && !(err instanceof SyntaxError)
          ? err.message
          : '无法连接账号服务，请稍后重试。',
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="account-page">
      <div className="account-art" aria-hidden="true">
        <span>
          {login ? 'WELCOME' : 'CAMPUS'}
          <br />
          {login ? 'BACK.' : 'ID.'}
        </span>
        <img src="/creative/round-2/campus-student-cutout.webp" alt="" />
      </div>
      {code ? (
        <div className="account-form" role="status">
          <h1>保存恢复码</h1>
          <p>忘记密码时，需用它重设密码。此码只展示一次，新码会使旧码失效。</p>
          <code>{code}</code>
          <button
            className="account-text"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(code);
                setCopied(true);
              } catch {
                setError('请选中恢复码手动复制。');
              }
            }}
          >
            {copied ? '已复制' : '复制恢复码'}
          </button>
          {error && <p role="alert">{error}</p>}
          <button className="account-submit" onClick={() => window.location.replace(destination)}>
            已保存，继续 <span aria-hidden="true">↗</span>
          </button>
        </div>
      ) : (
        <form method="post" className="account-form" onSubmit={submit} key={pathname}>
          <h1>{titles[mode]}</h1>
          {!change && (
            <label>
              用户名
              <input
                name="name"
                required
                minLength={3}
                maxLength={18}
                autoComplete="username"
                placeholder={login ? '输入用户名' : '3–18 个汉字、字母、数字或下划线'}
              />
              {mode === 'register' && <small>用户名公开显示，英文字母统一为小写。</small>}
            </label>
          )}
          {(change || mode === 'recover') && (
            <label>
              {change ? '当前密码' : '恢复码'}
              <input
                required
                name="proof"
                type="password"
                autoComplete={change ? 'current-password' : 'off'}
              />
            </label>
          )}
          <div className="password-row">
            <label htmlFor="account-password">
              {login || mode === 'register' ? '密码' : '新密码'}
            </label>
            <span className="account-field">
              <input
                id="account-password"
                name="password"
                type={visible ? 'text' : 'password'}
                required
                minLength={10}
                autoComplete={login ? 'current-password' : 'new-password'}
                placeholder={login ? '输入密码' : '至少 10 个字符，最多 72 字节'}
              />
              <button type="button" aria-pressed={visible} onClick={() => setVisible(!visible)}>
                {visible ? '隐藏' : '显示'}
              </button>
            </span>
          </div>
          {!login && (
            <label>
              确认密码
              <input
                name="confirm"
                type={visible ? 'text' : 'password'}
                autoComplete="new-password"
                required
                placeholder="再次输入密码"
              />
            </label>
          )}
          {error && <p role="alert">{error}</p>}
          <button disabled={busy} className="account-submit">
            {busy ? '正在提交…' : mode === 'recover' ? '重设密码' : titles[mode]}
            <span aria-hidden="true">↗</span>
          </button>
          <div className="account-options">
            {login && <Link to={'/recover' + search}>忘记密码？</Link>}
            <Link to={change ? '/profile' : login ? '/register' + search : '/login' + search}>
              {change ? '返回个人中心' : login ? '注册新账号' : '已有账号，去登录'}
            </Link>
          </div>
        </form>
      )}
    </section>
  );
}
