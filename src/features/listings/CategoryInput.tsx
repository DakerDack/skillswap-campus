import { useEffect, useId, useRef, useState, type ComponentProps } from 'react';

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

type CategoryProps = Omit<ComponentProps<'input'>, 'value' | 'onChange' | 'type' | 'list'> & {
  value: string;
  onChange: (value: string) => void;
  emptyLabel?: string;
};

export function CategoryInput({
  value,
  onChange,
  emptyLabel = '请选择分类',
  ...props
}: CategoryProps) {
  const generatedId = useId();
  const id = props.id ?? generatedId;
  const [editingCustom, setEditingCustom] = useState(false);
  const focusAtSelection = useRef<Element | null>(null);
  const customInput = useRef<HTMLInputElement>(null);
  const custom =
    editingCustom || Boolean(value && !LISTING_CATEGORIES.some((category) => category === value));
  useEffect(() => {
    if (!editingCustom) return;
    // 等原生菜单关闭并归还焦点后，再进入自定义输入。
    const frame = requestAnimationFrame(() => {
      // 用户已移到下一栏时，不能把焦点抢回分类框。
      if (
        document.activeElement === focusAtSelection.current ||
        document.activeElement === document.getElementById(id) ||
        document.activeElement === document.body
      )
        customInput.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [editingCustom, id]);
  return (
    <div className="creative-category-control">
      <select
        id={id}
        name={props.name}
        value={custom ? '__custom__' : value}
        disabled={props.disabled}
        required={props.required}
        aria-label={props['aria-label']}
        aria-invalid={props['aria-invalid']}
        aria-describedby={props['aria-describedby']}
        onChange={(event) => {
          const next = event.target.value;
          focusAtSelection.current = document.activeElement;
          setEditingCustom(next === '__custom__');
          onChange(next === '__custom__' ? '' : next);
        }}
      >
        <option value="">{emptyLabel}</option>
        {LISTING_CATEGORIES.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
        <option value="__custom__">自定义分类…</option>
      </select>
      {custom && (
        <input
          {...props}
          id={`${id}-custom`}
          ref={customInput}
          type="text"
          aria-label="自定义分类"
          placeholder="输入自定义分类"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </div>
  );
}
