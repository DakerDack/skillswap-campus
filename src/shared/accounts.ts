export const accounts = import.meta.env.MODE === 'accounts';
export const sessionChanged = 'skillswap-session';
export async function accountRequest(action: string, actor: string, body?: object) {
  const response = await fetch('/api/auth/' + action, {
    method: body ? 'POST' : 'GET',
    headers: { 'content-type': 'application/json', 'X-Account': encodeURIComponent(actor) || '-' },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || '账号服务不可用。');
  if (data.name !== null && typeof data.name !== 'string') throw new Error('账号服务不可用。');
  return data as { name: string | null; recovery?: string };
}
