import type { ComponentProps } from 'react';
import { Feedback } from '../Feedback';
import './CreativeFeedback.css';

const headings = {
  loading: 'ONE MOMENT.',
  empty: 'TAKE NOTE.',
  error: 'TRY AGAIN.',
  success: 'ALL SET.',
};

export function CreativeFeedback({ kind, children, onRetry }: ComponentProps<typeof Feedback>) {
  return (
    <div className="creative-feedback">
      <Feedback kind={kind}>
        <div className="creative-feedback-copy">
          <span className="creative-feedback-heading" aria-hidden="true">
            {headings[kind]}
          </span>
          <div className="creative-feedback-description">{children}</div>
        </div>
        {onRetry && (
          <button className="feedback-message-retry" type="button" onClick={onRetry}>
            <span>重试</span>
            <span className="creative-feedback-retry-icon" aria-hidden="true">
              ↗
            </span>
          </button>
        )}
      </Feedback>
    </div>
  );
}
