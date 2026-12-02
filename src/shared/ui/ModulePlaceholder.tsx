import type { ReactNode } from 'react';

export function ModulePlaceholder({
  title,
  owner,
  children,
}: {
  title: string;
  owner: string;
  children?: ReactNode;
}) {
  return (
    <section className="panel" aria-label={title}>
      <span className="eyebrow">SKILLSWAP CAMPUS</span>
      <h2>{title}</h2>
      <p className="owner">业务模块负责人：{owner}</p>
      <p className="notice">本页为独立开发入口，业务交互尚未实现。</p>
      {children}
    </section>
  );
}
