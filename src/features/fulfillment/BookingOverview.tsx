import { useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import type { ApiResult, BookingStatus } from '../../shared/contracts';
import { useApi, useSession } from '../../shared/session';
import { CreativeFeedback } from '../../shared/ui/creative/CreativeFeedback';
import { loadBookingOverview, type BookingOverviewEntry } from './bookingOverviewData';
import { bookingStatusLabels, displayUser, formatBookingTime } from './fulfillment';
import './overview.css';

function BookingEntry({
  entry: { booking, listing, review },
  actorId,
  history,
  reload,
}: {
  entry: BookingOverviewEntry;
  actorId: string;
  history: boolean;
  reload: () => void;
}) {
  const Heading = history ? 'h3' : 'h2';
  const isProvider = booking.providerId === actorId;
  const partnerId = isProvider ? booking.consumerId : booking.providerId;

  return (
    <li className="fulfillment-panel fulfillment-overview-entry">
      <div className="fulfillment-overview-entry-header">
        <Heading>{listing.ok ? listing.data.title : '帖子详情暂不可用'}</Heading>
        <span className="fulfillment-status" data-status={booking.status}>
          {bookingStatusLabels[booking.status]}
        </span>
      </div>
      <dl className="fulfillment-overview-facts">
        <div>
          <dt>预约时间</dt>
          <dd>
            <time dateTime={booking.scheduledAt}>{formatBookingTime(booking.scheduledAt)}</time>
          </dd>
        </div>
        <div>
          <dt>互助对象</dt>
          <dd>{displayUser(partnerId)}</dd>
        </div>
        <div>
          <dt>我的角色</dt>
          <dd>{isProvider ? '提供者' : '需求者'}</dd>
        </div>
      </dl>
      {review &&
        (review.ok ? (
          review.data ? (
            <div className="fulfillment-overview-review">
              <p>
                <strong>评价 {review.data.rating} / 5</strong>
              </p>
              <p>{review.data.comment}</p>
            </div>
          ) : (
            <p className="fulfillment-overview-review">尚未评价</p>
          )
        ) : (
          <CreativeFeedback kind="error" onRetry={reload}>
            评价读取失败。{review.error.message}
          </CreativeFeedback>
        ))}
      <Link
        className="fulfillment-overview-link"
        to={`/bookings/${encodeURIComponent(booking.id)}`}
      >
        查看详情 <span aria-hidden="true">↗</span>
      </Link>
    </li>
  );
}

function BookingResults({
  actorId,
  status,
  history = false,
}: {
  actorId: string;
  status?: BookingStatus;
  history?: boolean;
}) {
  const api = useApi();
  const [result, setResult] = useState<ApiResult<BookingOverviewEntry[]>>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    void loadBookingOverview(api, { status, history }).then((response) => {
      if (current) setResult(response);
    });
    return () => {
      current = false;
    };
  }, [api, status, history, attempt]);

  function reload() {
    setResult(undefined);
    setAttempt((value) => value + 1);
  }

  if (!result) {
    return (
      <CreativeFeedback kind="loading">
        {history ? '正在加载互助历史…' : '正在加载预约…'}
      </CreativeFeedback>
    );
  }
  if (!result.ok) {
    return (
      <CreativeFeedback kind="error" onRetry={reload}>
        {result.error.message}
      </CreativeFeedback>
    );
  }
  if (result.data.length === 0) {
    const emptyMessage = status
      ? '没有符合此状态的预约。'
      : history
        ? '暂时没有结束的预约。'
        : '你还没有参与预约。';
    return <CreativeFeedback kind="empty">{emptyMessage}</CreativeFeedback>;
  }

  const missingListing = result.data.find(
    ({ listing }) => !listing.ok && listing.error.code === 'NETWORK_ERROR',
  )?.listing;

  return (
    <>
      {missingListing && !missingListing.ok && (
        <CreativeFeedback kind="error" onRetry={reload}>
          帖子信息读取失败。{missingListing.error.message}
        </CreativeFeedback>
      )}
      <ul className="fulfillment-overview-list" role="list">
        {result.data.map((entry) => (
          <BookingEntry
            key={entry.booking.id}
            entry={entry}
            history={history}
            actorId={actorId}
            reload={reload}
          />
        ))}
      </ul>
    </>
  );
}

export function BookingsPage() {
  const { activeUserId } = useSession();
  const statusId = useId();
  const [status, setStatus] = useState<BookingStatus | ''>('');

  return (
    <section className="fulfillment-page" aria-label="我的预约">
      <header className="fulfillment-heading fulfillment-overview-heading">
        <h1>我的预约</h1>
        <div className="fulfillment-overview-filter">
          <label htmlFor={statusId}>预约状态</label>
          <select
            id={statusId}
            value={status}
            onChange={(event) => setStatus(event.target.value as BookingStatus | '')}
          >
            <option value="">全部状态</option>
            {Object.entries(bookingStatusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </header>
      <BookingResults
        key={`${activeUserId}:${status}`}
        actorId={activeUserId}
        status={status || undefined}
      />
    </section>
  );
}

export function BookingHistoryPanel() {
  const { activeUserId } = useSession();

  return (
    <section className="fulfillment-history" aria-label="互助历史">
      <header className="fulfillment-heading">
        <h2>互助历史</h2>
      </header>
      <BookingResults key={activeUserId} actorId={activeUserId} history />
    </section>
  );
}
