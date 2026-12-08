import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { ApiErrorCode, Booking, Listing } from '../../shared/contracts';
import { useApi, useSession } from '../../shared/session';
import { CreativeFeedback } from '../../shared/ui/creative/CreativeFeedback';
import {
  BOOKING_DURATION_LABEL,
  BOOKING_STATUS_LABELS,
  formatLocalDateTime,
  toLocalInputValue,
  validateScheduledAt,
} from './logic';
import './booking.css';

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; code: ApiErrorCode; message: string }
  | { status: 'ready'; listing: Listing };

export function BookingRequest({ listingId }: { listingId: string }) {
  const api = useApi();
  const { activeUserId } = useSession();
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const [scheduledAt, setScheduledAt] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<Booking | null>(null);
  const [readVersion, setReadVersion] = useState(0);
  const identityRef = useRef(activeUserId);
  identityRef.current = activeUserId;

  // 身份切换或帖子变化时重新读取；用 cancelled 丢掉过期响应。
  useEffect(() => {
    let cancelled = false;
    setLoad({ status: 'loading' });
    setCreated(null);
    setFormError(null);
    setSubmitting(false);
    void api.getListing(listingId).then((result) => {
      if (cancelled) return;
      setLoad(
        result.ok
          ? { status: 'ready', listing: result.data }
          : { status: 'error', code: result.error.code, message: result.error.message },
      );
    });
    return () => {
      cancelled = true;
    };
  }, [api, listingId, activeUserId, readVersion]);

  function retryListing() {
    setLoad({ status: 'loading' });
    setReadVersion((version) => version + 1);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const validation = validateScheduledAt(scheduledAt);
    if (!validation.ok) {
      setFormError(validation.message);
      return;
    }

    const actor = identityRef.current;
    const trimmed = message.trim();
    setFormError(null);
    setSubmitting(true);
    const result = await api.createBooking({
      listingId,
      scheduledAt: validation.iso,
      message: trimmed === '' ? undefined : trimmed,
    });

    // 提交期间切换了身份：丢弃旧身份的结果，等新身份重新读取。
    if (identityRef.current !== actor) return;

    setSubmitting(false);
    if (result.ok) {
      setCreated(result.data);
      setScheduledAt('');
      setMessage('');
    } else {
      setFormError(result.error.message);
    }
  }

  const minValue = toLocalInputValue(new Date());
  const listing = load.status === 'ready' ? load.listing : null;
  const isOwner = listing !== null && listing.ownerId === activeUserId;
  const hintId = `booking-time-hint-${listingId}`;
  const errorId = `booking-time-error-${listingId}`;

  return (
    <section className="booking-request" aria-label="预约申请">
      <div className="booking-head">
        <span className="eyebrow">预约安排</span>
        <h3>申请预约</h3>
        <p className="booking-ref">帖子编号：{listingId}</p>
      </div>

      {load.status === 'loading' && (
        <CreativeFeedback kind="loading">正在读取帖子信息…</CreativeFeedback>
      )}

      {load.status === 'error' && (
        <CreativeFeedback
          kind="error"
          onRetry={load.code === 'NETWORK_ERROR' ? retryListing : undefined}
        >
          {load.message}
        </CreativeFeedback>
      )}

      {load.status === 'ready' && (
        <>
          {created && (
            <div className="booking-success">
              <CreativeFeedback kind="success">预约申请已提交</CreativeFeedback>
              <dl className="booking-details">
                <div>
                  <dt>预约编号</dt>
                  <dd>{created.id}</dd>
                </div>
                <div>
                  <dt>当前状态</dt>
                  <dd>{BOOKING_STATUS_LABELS[created.status]}</dd>
                </div>
                <div>
                  <dt>预约时间</dt>
                  <dd>
                    {formatLocalDateTime(created.scheduledAt)}（{BOOKING_DURATION_LABEL}）
                  </dd>
                </div>
              </dl>
              <Link className="creative-detail-link" to={`/bookings/${created.id}`}>
                查看预约详情
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          )}

          {!created && isOwner && (
            <p className="booking-notice">这是你发布的帖子，不能申请自己的预约。</p>
          )}

          {!created && !isOwner && listing && !listing.active && (
            <p className="booking-notice">该帖子已下架，暂不接受新的预约申请。</p>
          )}

          {!created && !isOwner && listing && listing.active && (
            <form className="booking-form" onSubmit={handleSubmit} noValidate>
              <p className="booking-summary">
                {listing.title} · {listing.kind === 'offer' ? '技能提供' : '技能需求'}
              </p>

              <div className="booking-field">
                <label htmlFor={`booking-time-${listingId}`}>预约时间</label>
                <input
                  id={`booking-time-${listingId}`}
                  type="datetime-local"
                  value={scheduledAt}
                  min={minValue}
                  aria-describedby={formError ? errorId : hintId}
                  aria-invalid={formError ? true : undefined}
                  onChange={(event) => setScheduledAt(event.target.value)}
                  required
                />
                <p className="booking-hint" id={hintId}>
                  每次固定 {BOOKING_DURATION_LABEL}，按浏览器本地时区显示，提交后存为 UTC。
                </p>
              </div>

              <div className="booking-field">
                <label htmlFor={`booking-message-${listingId}`}>留言（可选）</label>
                <textarea
                  id={`booking-message-${listingId}`}
                  rows={3}
                  maxLength={200}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="简单说明你的需求或时间安排"
                />
              </div>

              {formError && (
                <p className="booking-error" id={errorId} role="alert">
                  {formError}
                </p>
              )}

              <button
                className="booking-submit creative-action is-primary"
                type="submit"
                disabled={submitting}
                aria-busy={submitting}
              >
                <span className="creative-action-label">
                  {submitting ? '提交中…' : '提交预约申请'}
                </span>
                <span className="creative-action-icon" aria-hidden="true">
                  {submitting ? '…' : '↗'}
                </span>
              </button>
            </form>
          )}
        </>
      )}
    </section>
  );
}
