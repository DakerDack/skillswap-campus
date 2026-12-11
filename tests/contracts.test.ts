import { describe, expect, it } from 'vitest';
import { API_ERROR_CODES } from '../src/shared/contracts';
import { DEMO_LISTINGS, DEMO_USERS } from '../src/shared/mocks/seed';

describe('项目骨架：共享数据结构', () => {
  it('包含两名不同的演示用户', () => {
    expect(DEMO_USERS).toHaveLength(2);
    expect(new Set(DEMO_USERS.map((user) => user.id)).size).toBe(2);
  });
  it('提供 offer 和 need 两类种子帖子', () => {
    expect(DEMO_LISTINGS).toHaveLength(20);
    expect(new Set(DEMO_LISTINGS.map((listing) => listing.id)).size).toBe(20);
    const categories = [
      '摄影',
      '编程',
      '视觉设计',
      '语言交流',
      '音乐',
      '运动',
      '办公效率',
      '学习方法',
      '手作',
      '生活技能',
    ];
    expect([...new Set(DEMO_LISTINGS.map((listing) => listing.category))].sort()).toEqual(
      [...categories].sort(),
    );
    for (const category of categories) {
      expect(
        DEMO_LISTINGS.filter((listing) => listing.category === category)
          .map((listing) => listing.kind)
          .sort(),
      ).toEqual(['need', 'offer']);
    }
    for (const listing of DEMO_LISTINGS) {
      expect(DEMO_USERS.some((user) => user.id === listing.ownerId)).toBe(true);
      expect(listing.active).toBe(true);
      expect(listing.title.trim().length).toBeGreaterThan(0);
      expect(listing.description.trim().length).toBeGreaterThan(0);
    }
  });
  it('统一错误码不重复', () => {
    expect(new Set(API_ERROR_CODES).size).toBe(API_ERROR_CODES.length);
  });
});
