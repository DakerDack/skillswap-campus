import type { Listing, User } from '../contracts';

/** 测试用虚构数据；不是注册认证，也不代表真实用户。 */
export const DEMO_USERS: readonly User[] = [
  { id: 'demo-a', nickname: '演示用户甲' },
  { id: 'demo-b', nickname: '演示用户乙' },
];

export const DEMO_LISTINGS: readonly Listing[] = [
  {
    id: 'listing-photo', ownerId: 'demo-a', kind: 'offer',
    title: '校园摄影入门指导', category: '摄影',
    description: '帮助零基础同学掌握基本构图与拍摄技巧。', active: true,
  },
  {
    id: 'listing-python', ownerId: 'demo-b', kind: 'need',
    title: '希望学习 Python 入门', category: '编程',
    description: '希望有人指导基础语法和第一个小项目。', active: true,
  },
];
