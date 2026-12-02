import { describe, expect, it } from 'vitest';
import { API_ERROR_CODES } from '../src/shared/contracts';
import { DEMO_LISTINGS, DEMO_USERS } from '../src/shared/mocks/seed';

describe('项目骨架：共享数据结构', () => {
  it('包含两名不同的演示用户', () => {
    expect(DEMO_USERS).toHaveLength(2);
    expect(new Set(DEMO_USERS.map((user) => user.id)).size).toBe(2);
  });
  it('提供 offer 和 need 两类种子帖子', () => {
    expect(DEMO_LISTINGS.map((listing) => listing.kind).sort()).toEqual(['need', 'offer']);
  });
  it('统一错误码不重复', () => {
    expect(new Set(API_ERROR_CODES).size).toBe(API_ERROR_CODES.length);
  });
});
