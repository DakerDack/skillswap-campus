import type { ReactNode } from 'react';
import './Feedback.css';

type FeedbackProps = {
  kind: 'loading' | 'error' | 'empty' | 'success';
  children: ReactNode;
  onRetry?: () => void;
};

export function Feedback({ kind, children, onRetry }: FeedbackProps) {
  return (
    <section
      className={`feedback-message feedback-message--${kind}`}
      role={kind === 'error' ? 'alert' : kind === 'empty' ? undefined : 'status'}
    >
      <div className="feedback-message-content">{children}</div>
      {onRetry ? (
        <button className="feedback-message-retry" type="button" onClick={onRetry}>
          重试
        </button>
      ) : null}
    </section>
  );
}
