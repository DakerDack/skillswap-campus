import { describe, expect, it } from 'vitest';
import { listingArtwork } from '../src/shared/ui/creative/FlipSkill';
import { DEMO_LISTINGS } from '../src/shared/mocks/seed';

describe('类别与当前题名共同约束编辑配图，不由旧ID或混合关键词猜测', () => {
  it.each([
    ['摄影', '校园摄影入门指导', 'photo'],
    ['编程', 'Python 语法学习', 'code'],
    ['编程', 'JavaScript 事件练习', 'code'],
    ['音乐', '摄影配乐与 Python 交流', 'type'],
    ['摄影与编程', 'Python 控制相机', 'type'],
    ['摄影', '英语口语互助', 'type'],
    ['编程', '音乐节奏练习', 'type'],
    ['  摄影  ', '构图基础', 'photo'],
    ['语言', 'English / 日本語 / 日常表达', 'type'],
  ])('%s / %s -> %s', (category, title, expected) => {
    expect(listingArtwork({ ...DEMO_LISTINGS[0], category, title })).toBe(expected);
  });
});
