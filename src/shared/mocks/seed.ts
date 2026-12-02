import type { Booking, Listing, Review, User } from '../contracts';

/** 测试用虚构数据；不是注册认证，也不代表真实用户。 */
export const DEMO_USERS: readonly User[] = [
  { id: 'demo-a', nickname: '演示用户甲' },
  { id: 'demo-b', nickname: '演示用户乙' },
];

export const DEMO_LISTINGS: readonly Listing[] = [
  {
    id: 'listing-photo',
    ownerId: 'demo-a',
    kind: 'offer',
    title: '校园摄影入门指导',
    category: '摄影',
    description: '帮助零基础同学掌握基本构图与拍摄技巧。',
    active: true,
  },
  {
    id: 'listing-python',
    ownerId: 'demo-b',
    kind: 'need',
    title: '希望学习 Python 入门',
    category: '编程',
    description: '希望有人指导基础语法和第一个小项目。',
    active: true,
  },
];

/** 每个仓库独立复制；预约相对初始化时间生成，固定 ID 供三个模块独立开发。 */
export function createSeedData(now = Date.now()) {
  const at = (hours: number) => new Date(now + hours * 3_600_000).toISOString();
  const offer = {
    listingId: 'listing-photo',
    senderId: 'demo-b',
    receiverId: 'demo-a',
    providerId: 'demo-a',
    consumerId: 'demo-b',
    message: '希望获得入门指导',
  };
  const need = {
    listingId: 'listing-python',
    senderId: 'demo-a',
    receiverId: 'demo-b',
    providerId: 'demo-a',
    consumerId: 'demo-b',
    message: '我可以提供帮助',
  };
  const bookings: Booking[] = [
    { ...offer, id: 'pending-offer', scheduledAt: at(24), status: 'PENDING' },
    { ...offer, id: 'accepted-offer', scheduledAt: at(48), status: 'ACCEPTED' },
    { ...need, id: 'accepted-need', scheduledAt: at(72), status: 'ACCEPTED' },
    { ...offer, id: 'completed-offer', scheduledAt: at(-48), status: 'COMPLETED' },
    { ...need, id: 'completed-need', scheduledAt: at(-24), status: 'COMPLETED' },
  ];
  const reviews: Review[] = [
    {
      id: 'review-offer',
      bookingId: 'completed-offer',
      authorId: 'demo-b',
      rating: 5,
      comment: '指导清晰，很有帮助。',
    },
  ];
  return { listings: DEMO_LISTINGS.map((listing) => ({ ...listing })), bookings, reviews };
}
