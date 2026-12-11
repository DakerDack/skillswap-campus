import { useId, type ComponentProps } from 'react';

// 便于选择和统一命名；仍允许任意非空自定义分类，不是 API 枚举。
export const LISTING_CATEGORIES = [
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
] as const;

export function CategoryInput(props: ComponentProps<'input'>) {
  const listId = useId();
  return (
    <>
      <input {...props} list={listId} />
      <datalist id={listId}>
        {LISTING_CATEGORIES.map((category) => (
          <option key={category} value={category} />
        ))}
      </datalist>
    </>
  );
}
