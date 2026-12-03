import { describe, expect, it } from 'vitest';
import { validateListing } from './form';

const valid = {
  kind: 'offer' as const,
  title: '摄影互助',
  category: '摄影',
  description: '一起练习构图',
};

describe('A：发布与编辑字段校验', () => {
  it('接受提供和求助的有效文字，不额外限制分类', () => {
    expect(validateListing(valid)).toEqual({});
    expect(validateListing({ ...valid, kind: 'need', category: '自定义分类' })).toEqual({});
  });
  it.each(['title', 'category', 'description'] as const)('拒绝纯空白的 %s', (field) => {
    expect(validateListing({ ...valid, [field]: ' \n\t ' })).toHaveProperty(field);
  });
  it('一次返回所有缺失字段，保留用户输入', () => {
    const input = { ...valid, title: ' ', category: '', description: '\n' };
    expect(Object.keys(validateListing(input))).toEqual(['title', 'category', 'description']);
    expect(input.title).toBe(' ');
  });
});
