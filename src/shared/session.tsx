import { createContext, useEffect, useContext, useMemo, useState, type ReactNode } from 'react';
import { createApi } from './api';
import type { SkillSwapApi, UserId } from './contracts';
import { accounts, accountRequest, sessionChanged } from './accounts';
import { DEMO_USERS } from './mocks/seed';

interface DemoSession {
  activeUserId: UserId;
  setActiveUserId: (id: UserId) => void;
  api: SkillSwapApi;
}

const SessionContext = createContext<DemoSession | null>(null);

export function DemoSessionProvider({ children }: { children: ReactNode }) {
  const [activeUserId, setActiveUserId] = useState(accounts ? '' : DEMO_USERS[0].id);
  const [state, ready] = useState(accounts ? 'loading' : 'done');
  useEffect(() => {
    if (!accounts) return;
    let alive = true;
    function load() {
      void accountRequest('session', '')
        .then(({ name }) => {
          if (alive) {
            setActiveUserId(name ?? '');
            ready('done');
          }
        })
        .catch(() => {
          if (alive) ready('error');
        });
    }
    load();
    function sync(event: StorageEvent) {
      if (event.key === 'skillswap-account-change') window.location.reload();
    }
    window.addEventListener('storage', sync);
    function restore(e: PageTransitionEvent) {
      if (e.persisted) window.location.reload();
    }
    window.addEventListener('pageshow', restore);
    window.addEventListener(sessionChanged, load);
    return () => {
      alive = false;
      window.removeEventListener('storage', sync);
      window.removeEventListener('pageshow', restore);
      window.removeEventListener(sessionChanged, load);
    };
  }, []);
  const value = useMemo(
    () => ({ activeUserId, setActiveUserId, api: createApi(() => activeUserId) }),
    [activeUserId],
  );
  if (state === 'loading') return <p role="status">正在读取账号…</p>;
  if (state === 'error')
    return (
      <p role="alert">
        无法连接账号服务。<button onClick={() => window.location.reload()}>重试</button>
      </p>
    );
  return (
    <SessionContext.Provider key={accounts ? activeUserId : 'default'} value={value}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error('请在 DemoSessionProvider 内使用演示身份');
  return session;
}

export function useApi() {
  return useSession().api;
}
