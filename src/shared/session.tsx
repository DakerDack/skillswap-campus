import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { createApi } from './api';
import type { SkillSwapApi, UserId } from './contracts';
import { DEMO_USERS } from './mocks/seed';

interface DemoSession {
  activeUserId: UserId;
  setActiveUserId: (id: UserId) => void;
  api: SkillSwapApi;
}

const SessionContext = createContext<DemoSession | null>(null);

export function DemoSessionProvider({ children }: { children: ReactNode }) {
  const [activeUserId, setActiveUserId] = useState(DEMO_USERS[0].id);
  const value = useMemo(
    () => ({ activeUserId, setActiveUserId, api: createApi(() => activeUserId) }),
    [activeUserId],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error('请在 DemoSessionProvider 内使用演示身份');
  return session;
}

export function useApi() {
  return useSession().api;
}
