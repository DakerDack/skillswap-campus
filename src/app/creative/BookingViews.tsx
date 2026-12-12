import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookingsPage } from '../../features/fulfillment';
import {
  loadBookingOverview,
  type BookingOverviewEntry,
} from '../../features/fulfillment/bookingOverviewData';
import { displayUser } from '../../features/fulfillment/fulfillment';
import type { ApiResult } from '../../shared/contracts';
import { useSession } from '../../shared/session';
import { CreativeFeedback } from '../../shared/ui/creative/CreativeFeedback';
import './BookingViews.css';

const tasks = [
  {
    key: 'reply',
    icon: 'M9 5 3 11l6 6M4 11h9q7 0 7 8',
    label: '待我回应',
    action: '回应申请',
    status: 'PENDING',
    empty: '暂时没有需要你回应的预约。',
  },
  {
    key: 'confirm',
    icon: 'M6 12l5 5L22 5M21 12a9 9 0 1 1-6-8',
    label: '待我确认',
    action: '查看互助',
    status: 'ACCEPTED',
    empty: '暂时没有需要你确认完成的预约。',
  },
  {
    key: 'review',
    icon: 'm12 2 3 6.5 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4L7 14.5l-5-5 7-1Z',
    label: '待我评价',
    action: '去评价',
    status: 'COMPLETED',
    empty: '暂时没有需要你评价的预约。',
  },
] as const;
type Task = (typeof tasks)[number];

const day = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium' });
const clock = new Intl.DateTimeFormat('zh-CN', { timeStyle: 'short' });

function ViewIcon({ path }: { path: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d={path}
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function BookingViews() {
  const [query] = useSearchParams();
  const selected = tasks.find(({ key }) => key === query.get('task'));
  const { activeUserId } = useSession();
  return (
    <>
      <nav className="booking-views" aria-label="预约视图">
        <Link to="/bookings" aria-current={!selected ? 'page' : undefined}>
          <ViewIcon path="M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM8 3v4m8-4v4M3 11h18M8 16h.1m4 0h.1" />
          全部预约
        </Link>
        {tasks.map(({ key, label, icon }) => (
          <Link
            key={key}
            to={`/bookings?task=${key}`}
            aria-current={selected?.key === key ? 'page' : undefined}
          >
            <ViewIcon path={icon} />
            {label}
          </Link>
        ))}
      </nav>
      {selected ? <TaskList key={activeUserId + selected.key} task={selected} /> : <BookingsPage />}
    </>
  );
}

function TaskList({ task }: { task: Task }) {
  const { api, activeUserId } = useSession();
  const [result, setResult] = useState<ApiResult<BookingOverviewEntry[]>>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let current = true;
    void loadBookingOverview(api, { status: task.status, history: task.key === 'review' }).then(
      (response) => {
        if (current) setResult(response);
      },
    );
    return () => {
      current = false;
    };
  }, [api, task, attempt]);
  function retry() {
    setResult(undefined);
    setAttempt((value) => value + 1);
  }
  const eligible = result?.ok
    ? result.data.filter(
        ({ booking }) =>
          (task.key === 'reply' ? booking.receiverId : booking.consumerId) === activeUserId,
      )
    : [];
  const entries = eligible.filter(
    ({ review }) => task.key !== 'review' || (review?.ok && !review.data),
  );
  const reviewFailed = eligible.some(({ review }) => review && !review.ok);
  const listingFailed = entries.some(
    ({ listing }) => !listing.ok && listing.error.code === 'NETWORK_ERROR',
  );
  return (
    <section className="fulfillment-page booking-agenda" aria-label="我的预约">
      <header className="fulfillment-heading">
        <h1>{task.label}</h1>
        {result?.ok && !reviewFailed && (
          <strong aria-label={`${entries.length} 条预约`}>
            {String(entries.length).padStart(2, '0')}
          </strong>
        )}
      </header>
      {!result ? (
        <CreativeFeedback kind="loading">正在加载预约…</CreativeFeedback>
      ) : !result.ok ? (
        <CreativeFeedback kind="error" onRetry={retry}>
          {result.error.message}
        </CreativeFeedback>
      ) : reviewFailed ? (
        <CreativeFeedback kind="error" onRetry={retry}>
          部分评价读取失败，暂时无法确认这些预约是否需要评价。
        </CreativeFeedback>
      ) : listingFailed ? (
        <CreativeFeedback kind="error" onRetry={retry}>
          帖子信息读取失败。
        </CreativeFeedback>
      ) : (
        !entries.length && <CreativeFeedback kind="empty">{task.empty}</CreativeFeedback>
      )}
      {entries.length > 0 && (
        <ul role="list">
          {entries.map(({ booking, listing }) => (
            <li key={booking.id}>
              <time dateTime={booking.scheduledAt}>
                {day.format(new Date(booking.scheduledAt))}
                <b>{clock.format(new Date(booking.scheduledAt))}</b>
              </time>
              <div>
                <h2>{listing.ok ? listing.data.title : '帖子详情暂不可用'}</h2>
                <p>
                  {displayUser(
                    booking.consumerId === activeUserId ? booking.providerId : booking.consumerId,
                  )}
                  <span aria-hidden="true"> / </span>
                  {booking.consumerId === activeUserId ? '我向对方学习' : '我提供帮助'}
                </p>
              </div>
              <Link
                className="creative-detail-link"
                to={`/bookings/${encodeURIComponent(booking.id)}`}
              >
                {task.action}
                <span aria-hidden="true">↗</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
