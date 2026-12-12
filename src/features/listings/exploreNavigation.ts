import type { ListingFilters } from '../../shared/contracts';

export function readExploreFilters(search: string): ListingFilters {
  const params = new URLSearchParams(search);
  const kind = params.get('kind');
  return {
    kind: kind === 'offer' || kind === 'need' ? kind : undefined,
    category: params.get('category')?.trim() || undefined,
    query: params.get('q')?.trim() || undefined,
  };
}

// 仅保存当前标签页的导航位置，不保存帖子、身份或其他业务数据。
export const explorePositions = new Map<string, { scrollY: number; listingId: string }>();
