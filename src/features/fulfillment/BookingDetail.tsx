import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  BOOKING_DURATION_MINUTES,
  type ApiResult,
  type Booking,
  type Listing,
  type Review,
} from '../../shared/contracts';
import { useApi, useSession } from '../../shared/session';
import { Feedback } from '../../shared/ui/Feedback';
import { bookingStatusLabels, displayUser, formatBookingTime, validateReview } from './fulfillment';

type DetailProps = { bookingActions: (onChanged: () => void) => ReactNode };
type BookingReadError = Extract<ApiResult<Booking>, { ok: false }>['error'];

export function BookingDetailPage({ bookingActions }: DetailProps) {
  const { id = '' } = useParams();
  const { activeUserId } = useSession();

  return (
    <section className="fulfillment-page" aria-label="预约详情">
      <header className="fulfillment-heading">
        <Link className="fulfillment-link" to="/bookings">
          返回预约列表
        </Link>
        <h1>预约详情</h1>
      </header>
      <BookingDetail
        key={JSON.stringify([id, activeUserId])}
        id={id}
        bookingActions={bookingActions}
      />
    </section>
  );
}

function BookingDetail({ id, bookingActions }: DetailProps & { id: string }) {
  const api = useApi();
  const { activeUserId } = useSession();
  const [booking, setBooking] = useState<Booking>();
  const [readError, setReadError] = useState<BookingReadError>();
  const [readVersion, setReadVersion] = useState(0);
  const [actionsVersion, setActionsVersion] = useState(0);
  const [completeError, setCompleteError] = useState('');
  const [completedHere, setCompletedHere] = useState(false);
  const [completing, setCompleting] = useState(false);
  const active = useRef(false);
  const completingRequest = useRef(false);
  const reloadBooking = useCallback(() => setReadVersion((version) => version + 1), []);

  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setReadError(undefined);
    void api.getBooking(id).then((result) => {
      if (cancelled) return;
      if (result.ok) {
        setBooking(result.data);
      } else {
        setReadError(result.error);
        if (result.error.code !== 'NETWORK_ERROR') setBooking(undefined);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [api, id, readVersion]);

  async function complete() {
    if (!booking || !canComplete || completingRequest.current) return;
    completingRequest.current = true;
    setCompleting(true);
    setCompleteError('');
    try {
      const result = await api.completeBooking(booking.id);
      if (!active.current) return;
      if (result.ok) {
        setBooking(result.data);
        setCompletedHere(true);
        setActionsVersion((version) => version + 1);
        reloadBooking();
      } else {
        setCompleteError(result.error.message);
        if (result.error.code === 'INVALID_STATE') {
          setActionsVersion((version) => version + 1);
          reloadBooking();
        }
      }
    } finally {
      completingRequest.current = false;
      if (active.current) setCompleting(false);
    }
  }

  const isConsumer = booking?.consumerId === activeUserId;
  const canComplete = booking?.status === 'ACCEPTED' && isConsumer;

  return (
    <>
      {readError && (
        <Feedback
          kind="error"
          onRetry={readError.code === 'NETWORK_ERROR' ? reloadBooking : undefined}
        >
          {readError.message}
        </Feedback>
      )}
      {!booking && !readError && <Feedback kind="loading">正在读取预约…</Feedback>}
      {booking && (
        <>
          <BookingSummary booking={booking} />
          <div key={actionsVersion}>{bookingActions(reloadBooking)}</div>
          {booking.status === 'ACCEPTED' && (
            <section className="fulfillment-panel" aria-label="确认履约">
              <h2>确认履约</h2>
              {canComplete ? (
                <>
                  <p>技能互助完成后，请确认履约，再提交评价。</p>
                  <button
                    className="fulfillment-button"
                    type="button"
                    disabled={completing}
                    onClick={() => void complete()}
                  >
                    {completing ? '正在确认…' : '确认完成'}
                  </button>
                </>
              ) : (
                <p>等待需求者确认完成。</p>
              )}
            </section>
          )}
          {completedHere && <Feedback kind="success">预约已完成。</Feedback>}
          {completeError && <Feedback kind="error">{completeError}</Feedback>}
          {booking.status === 'COMPLETED' && (
            <ReviewPanel booking={booking} isConsumer={isConsumer} reloadBooking={reloadBooking} />
          )}
        </>
      )}
    </>
  );
}

function BookingSummary({ booking }: { booking: Booking }) {
  const api = useApi();
  const [listingResult, setListingResult] = useState<ApiResult<Listing>>();

  useEffect(() => {
    let cancelled = false;
    void api.getListing(booking.listingId).then((result) => {
      if (!cancelled) setListingResult(result);
    });
    return () => {
      cancelled = true;
    };
  }, [api, booking.listingId]);

  return (
    <section className="fulfillment-panel" aria-label="预约信息">
      <div className="fulfillment-summary-heading">
        <h2>
          {listingResult?.ok ? (
            <Link
              className="fulfillment-link"
              to={`/listings/${encodeURIComponent(booking.listingId)}`}
            >
              {listingResult.data.title}
            </Link>
          ) : (
            '预约信息'
          )}
        </h2>
        <span className="fulfillment-status" data-status={booking.status}>
          {bookingStatusLabels[booking.status]}
        </span>
      </div>
      {listingResult?.ok === false && (
        <p className="fulfillment-muted">帖子信息暂不可查看。{listingResult.error.message}</p>
      )}
      <dl className="fulfillment-facts">
        <div>
          <dt>预约时间</dt>
          <dd>
            <time dateTime={booking.scheduledAt}>{formatBookingTime(booking.scheduledAt)}</time>
            {' · '}
            {BOOKING_DURATION_MINUTES} 分钟
          </dd>
        </div>
        <div>
          <dt>提供者</dt>
          <dd>{displayUser(booking.providerId)}</dd>
        </div>
        <div>
          <dt>需求者</dt>
          <dd>{displayUser(booking.consumerId)}</dd>
        </div>
      </dl>
      <div className="fulfillment-message">
        <h3>预约留言</h3>
        <p>{booking.message || '暂无留言'}</p>
      </div>
    </section>
  );
}

function ReviewPanel({
  booking,
  isConsumer,
  reloadBooking,
}: {
  booking: Booking;
  isConsumer: boolean;
  reloadBooking: () => void;
}) {
  const api = useApi();
  const [read, setRead] = useState<ApiResult<Review[]>>();
  const [submitted, setSubmitted] = useState<Review>();
  const [version, setVersion] = useState(0);
  const [rating, setRating] = useState('');
  const [comment, setComment] = useState('');
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const active = useRef(false);
  const request = useRef(false);
  const retry = () => setVersion((current) => current + 1);

  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setRead(undefined);
    void api.listReviews(booking.listingId).then((result) => {
      if (!cancelled) setRead(result);
    });
    return () => {
      cancelled = true;
    };
  }, [api, booking.listingId, version]);

  const review =
    submitted ?? (read?.ok ? read.data.find((entry) => entry.bookingId === booking.id) : undefined);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isConsumer || !read?.ok || review || request.current) return;
    const validation = validateReview(rating, comment);
    if ('error' in validation) {
      setSaveError(validation.error);
      return;
    }

    request.current = true;
    setSaving(true);
    setSaveError('');
    try {
      const result = await api.createReview({ bookingId: booking.id, ...validation.review });
      if (!active.current) return;
      if (result.ok) {
        setSubmitted(result.data);
        retry();
        reloadBooking();
      } else {
        setSaveError(result.error.message);
        if (result.error.code === 'CONFLICT') retry();
      }
    } finally {
      request.current = false;
      if (active.current) setSaving(false);
    }
  }

  return (
    <section className="fulfillment-panel" aria-label="预约评价">
      <h2>预约评价</h2>
      {submitted && <Feedback kind="success">评价已提交。</Feedback>}
      {saveError && <Feedback kind="error">{saveError}</Feedback>}
      {!read && !review && <Feedback kind="loading">正在读取评价…</Feedback>}
      {read?.ok === false && (
        <Feedback kind="error" onRetry={retry}>
          {read.error.message}
        </Feedback>
      )}
      {review && (
        <div className="fulfillment-review">
          <strong>已评价 · {review.rating} / 5 分</strong>
          <p>{review.comment}</p>
          <p className="fulfillment-muted">{displayUser(review.authorId)}</p>
        </div>
      )}
      {read?.ok && !review && !isConsumer && <p>暂无评价。</p>}
      {read?.ok && !review && isConsumer && (
        <form
          className="fulfillment-form"
          aria-label="提交评价"
          onSubmit={(event) => void submit(event)}
        >
          <label>
            评分
            <select
              aria-required="true"
              value={rating}
              disabled={saving}
              onChange={(event) => setRating(event.target.value)}
            >
              <option value="">请选择评分</option>
              {[1, 2, 3, 4, 5].map((value) => (
                <option value={value} key={value}>
                  {value} 分
                </option>
              ))}
            </select>
          </label>
          <label>
            评价内容
            <textarea
              aria-required="true"
              value={comment}
              rows={4}
              disabled={saving}
              onChange={(event) => setComment(event.target.value)}
            />
          </label>
          <button className="fulfillment-button" type="submit" disabled={saving}>
            {saving ? '正在提交…' : '提交评价'}
          </button>
        </form>
      )}
    </section>
  );
}
