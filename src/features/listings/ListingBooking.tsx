import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BOOKING_DURATION_MINUTES, type ListingKind } from '../../shared/contracts';

export function ListingBooking({ kind, children }: { kind: ListingKind; children: ReactNode }) {
  const slot = useRef<HTMLDivElement>(null);
  const [belowViewport, setBelowViewport] = useState(false);

  useEffect(() => {
    const target = slot.current;
    if (!target) return;
    // 短屏直接跳至页尾可能越过整段表单，不一定触发交叉事件。
    const mobile = matchMedia('(max-width: 700px)');
    const checkPosition = () => {
      setBelowViewport(mobile.matches && target.getBoundingClientRect().top > innerHeight);
    };
    checkPosition();
    window.addEventListener('scroll', checkPosition, { passive: true });
    window.addEventListener('resize', checkPosition);
    return () => {
      window.removeEventListener('scroll', checkPosition);
      window.removeEventListener('resize', checkPosition);
    };
  }, []);

  function focusTime() {
    const time = slot.current?.querySelector<HTMLInputElement>('input[type="datetime-local"]');
    if (!time) return;
    time.focus({ preventScroll: true });
    time.scrollIntoView({
      block: 'center',
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  return (
    <div className="creative-booking-slot" ref={slot}>
      {belowViewport && (
        <div className="creative-booking-jump">
          <span className="creative-booking-duration">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
              <path d="M12 3a9 9 0 0 1 9 9" stroke="var(--creative-orange)" strokeWidth="3" />
              <path
                d="M12 7v5l3.5 2"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
            {BOOKING_DURATION_MINUTES} 分钟
          </span>
          <button className="creative-action is-primary" type="button" onClick={focusTime}>
            <span className="creative-action-label">
              {kind === 'offer' ? '约时间学习' : '约时间帮忙'}
            </span>
            <span className="creative-action-icon" aria-hidden="true">
              ↓
            </span>
          </button>
        </div>
      )}
      {children}
    </div>
  );
}
