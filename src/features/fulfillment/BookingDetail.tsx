import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  BOOKING_DURATION_MINUTES,
  type ApiResult,
  type Booking,
  type Listing,
  type Review,
} from '../../shared/contracts';
import { useApi, useSession } from '../../shared/session';
import { CreativeFeedback } from '../../shared/ui/creative/CreativeFeedback';
import {
  bookingStatusLabels,
  displayUser,
  formatBookingTime,
  validateReview,
  type ReviewFieldError,
} from './fulfillment';

type DetailProps = { bookingActions: (onChanged: () => void) => ReactNode };
type BookingReadError = Extract<ApiResult<Booking>, { ok: false }>['error'];

export function BookingDetailPage({ bookingActions }: DetailProps) {
  const { id = '' } = useParams();
  const { activeUserId } = useSession();

  return (
    <section className="fulfillment-page" aria-label="预约详情">
      <header className="fulfillment-heading fulfillment-detail-heading">
        <Link className="creative-detail-link" to="/bookings">
          返回预约列表 <span aria-hidden="true">←</span>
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
        <CreativeFeedback
          kind="error"
          onRetry={readError.code === 'NETWORK_ERROR' ? reloadBooking : undefined}
        >
          {readError.message}
        </CreativeFeedback>
      )}
      {!booking && !readError && <CreativeFeedback kind="loading">正在读取预约…</CreativeFeedback>}
      {booking && (
        <>
          <BookingSummary key={booking.listingId} booking={booking} />
          <div key={actionsVersion}>{bookingActions(reloadBooking)}</div>
          {booking.status === 'ACCEPTED' && (
            <section className="fulfillment-panel fulfillment-confirmation" aria-label="确认履约">
              <h2>确认履约</h2>
              {canComplete ? (
                <>
                  <p>技能互助完成后，请确认履约，再提交评价。</p>
                  <button
                    className="creative-action is-primary"
                    type="button"
                    disabled={completing}
                    aria-busy={completing}
                    onClick={() => void complete()}
                  >
                    <span className="creative-action-label">
                      {completing ? '正在确认…' : '确认完成'}
                    </span>
                    <span className="creative-action-icon" aria-hidden="true">
                      {completing ? '…' : '↗'}
                    </span>
                  </button>
                </>
              ) : (
                <p>等待需求者确认完成。</p>
              )}
            </section>
          )}
          {completedHere && <CreativeFeedback kind="success">预约已完成。</CreativeFeedback>}
          {completeError && <CreativeFeedback kind="error">{completeError}</CreativeFeedback>}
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
  const [listingReadVersion, setListingReadVersion] = useState(0);
  const [listingResult, setListingResult] = useState<ApiResult<Listing>>();
  const participants = [
    { role: '提供者', id: booking.providerId },
    { role: '需求者', id: booking.consumerId },
  ];

  useEffect(() => {
    let cancelled = false;
    void api.getListing(booking.listingId).then((result) => {
      if (!cancelled) setListingResult(result);
    });
    return () => {
      cancelled = true;
    };
  }, [api, booking.listingId, listingReadVersion]);

  function retryListing() {
    setListingResult(undefined);
    setListingReadVersion((version) => version + 1);
  }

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
      {listingReadVersion > 0 && !listingResult && (
        <CreativeFeedback kind="loading">正在重新读取帖子信息…</CreativeFeedback>
      )}
      {listingResult?.ok === false &&
        (listingResult.error.code === 'NETWORK_ERROR' ? (
          <CreativeFeedback kind="error" onRetry={retryListing}>
            帖子信息暂不可查看。{listingResult.error.message}
          </CreativeFeedback>
        ) : (
          <p className="fulfillment-muted">帖子信息暂不可查看。{listingResult.error.message}</p>
        ))}
      <dl className="fulfillment-facts">
        <div>
          <dt>预约时间</dt>
          <dd>
            <time dateTime={booking.scheduledAt}>{formatBookingTime(booking.scheduledAt)}</time>
            {' · '}
            {BOOKING_DURATION_MINUTES} 分钟
          </dd>
        </div>
        {participants.map(({ role, id }) => (
          <div key={role}>
            <dt>{role}</dt>
            <dd className="fulfillment-fact-person">
              <span>{displayUser(id)}</span>
              {id === booking.senderId && (
                <>
                  {' '}
                  <span className="fulfillment-participant-label">申请者</span>
                </>
              )}
              {id === booking.receiverId && (
                <>
                  {' '}
                  <span className="fulfillment-participant-label">帖子作者</span>
                </>
              )}
            </dd>
          </div>
        ))}
        <div className="fulfillment-booking-number">
          <dt>预约编号</dt>
          <dd>{booking.id}</dd>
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
  const fieldId = useId();
  const [read, setRead] = useState<ApiResult<Review[]>>();
  const [submitted, setSubmitted] = useState<Review>();
  const [version, setVersion] = useState(0);
  const [rating, setRating] = useState('');
  const [comment, setComment] = useState('');
  const [fieldError, setFieldError] = useState<ReviewFieldError>();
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
    setSaveError('');
    const validation = validateReview(rating, comment);
    if ('error' in validation) {
      setFieldError(validation);
      return;
    }

    request.current = true;
    setSaving(true);
    setFieldError(undefined);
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
      {submitted && <CreativeFeedback kind="success">评价已提交。</CreativeFeedback>}
      {saveError && <CreativeFeedback kind="error">{saveError}</CreativeFeedback>}
      {!read && !review && <CreativeFeedback kind="loading">正在读取评价…</CreativeFeedback>}
      {read?.ok === false && (
        <CreativeFeedback kind="error" onRetry={retry}>
          {read.error.message}
        </CreativeFeedback>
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
          noValidate
          onSubmit={(event) => void submit(event)}
        >
          <div className="fulfillment-field">
            <label htmlFor={`${fieldId}-rating`}>评分</label>
            <select
              id={`${fieldId}-rating`}
              required
              aria-invalid={fieldError?.field === 'rating'}
              aria-describedby={fieldError?.field === 'rating' ? `${fieldId}-error` : undefined}
              value={rating}
              disabled={saving}
              onChange={(event) => {
                setRating(event.target.value);
                if (fieldError?.field === 'rating') setFieldError(undefined);
              }}
            >
              <option value="">请选择评分</option>
              {[1, 2, 3, 4, 5].map((value) => (
                <option value={value} key={value}>
                  {value} 分
                </option>
              ))}
            </select>
            {fieldError?.field === 'rating' && (
              <p className="fulfillment-field-error" id={`${fieldId}-error`} role="alert">
                {fieldError.error}
              </p>
            )}
          </div>
          <div className="fulfillment-field">
            <label htmlFor={`${fieldId}-comment`}>评价内容</label>
            <textarea
              id={`${fieldId}-comment`}
              required
              aria-invalid={fieldError?.field === 'comment'}
              aria-describedby={fieldError?.field === 'comment' ? `${fieldId}-error` : undefined}
              value={comment}
              rows={4}
              disabled={saving}
              onChange={(event) => {
                setComment(event.target.value);
                if (fieldError?.field === 'comment') setFieldError(undefined);
              }}
            />
            {fieldError?.field === 'comment' && (
              <p className="fulfillment-field-error" id={`${fieldId}-error`} role="alert">
                {fieldError.error}
              </p>
            )}
          </div>
          <button
            className="creative-action is-primary"
            type="submit"
            disabled={saving}
            aria-busy={saving}
          >
            <span className="creative-action-label">{saving ? '正在提交…' : '提交评价'}</span>
            <span className="creative-action-icon" aria-hidden="true">
              {saving ? '…' : '↗'}
            </span>
          </button>
        </form>
      )}
    </section>
  );
}
