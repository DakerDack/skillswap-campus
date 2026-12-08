import { useEffect, useRef, useState } from 'react';
import type { Booking } from '../../shared/contracts';
import { useApi, useSession } from '../../shared/session';
import { getBookingPermissions, isTerminalStatus } from './logic';
import './booking.css';

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; booking: Booking };

type PendingAction = 'accept' | 'reject' | 'cancel';

const ACTION_NOTICES: Record<PendingAction, string> = {
  accept: '已接受预约。',
  reject: '已拒绝预约。',
  cancel: '预约已取消。',
};

export function BookingActions({
  bookingId,
  onChanged,
}: {
  bookingId: string;
  onChanged: () => void;
}) {
  const api = useApi();
  const { activeUserId } = useSession();
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const identityRef = useRef(activeUserId);
  identityRef.current = activeUserId;

  // 身份切换或预约变化时重新读取；用 cancelled 丢掉过期响应。
  useEffect(() => {
    let cancelled = false;
    setLoad({ status: 'loading' });
    setPending(null);
    setActionError(null);
    setNotice(null);
    void api.getBooking(bookingId).then((result) => {
      if (cancelled) return;
      setLoad(
        result.ok
          ? { status: 'ready', booking: result.data }
          : { status: 'error', message: result.error.message },
      );
    });
    return () => {
      cancelled = true;
    };
  }, [api, bookingId, activeUserId]);

  async function runAction(action: PendingAction) {
    if (pending) return;
    const actor = identityRef.current;
    setPending(action);
    setActionError(null);
    setNotice(null);

    const result =
      action === 'cancel'
        ? await api.cancelBooking(bookingId)
        : await api.respondBooking(bookingId, action);

    // 提交期间切换了身份：丢弃旧身份的结果，等新身份重新读取。
    if (identityRef.current !== actor) return;

    setPending(null);
    if (!result.ok) {
      // 失败保留原状态，不调用 onChanged。
      setActionError(result.error.message);
      return;
    }

    setLoad({ status: 'ready', booking: result.data });
    setNotice(ACTION_NOTICES[action]);
    onChanged();
  }

  const booking = load.status === 'ready' ? load.booking : null;
  const permissions = booking ? getBookingPermissions(booking, activeUserId) : null;
  const canAct =
    permissions !== null &&
    (permissions.canAccept || permissions.canReject || permissions.canCancel);

  return (
    <section className="booking-actions" aria-label="预约响应">
      <h2>预约操作</h2>

      {load.status === 'loading' && (
        <p className="booking-status" role="status">
          正在加载预约操作…
        </p>
      )}

      {load.status === 'error' && (
        <p className="booking-error" role="alert">
          {load.message}
        </p>
      )}

      {booking && (
        <>
          {actionError && (
            <p className="booking-error" role="alert">
              {actionError}
            </p>
          )}

          {notice && (
            <p className="booking-notice booking-notice--ok" role="status">
              {notice}
            </p>
          )}

          {canAct ? (
            <div className="booking-buttons">
              {permissions.canAccept && (
                <button
                  type="button"
                  className="booking-button booking-button--primary"
                  disabled={pending !== null}
                  onClick={() => void runAction('accept')}
                >
                  {pending === 'accept' ? '接受中…' : '接受预约'}
                </button>
              )}
              {permissions.canReject && (
                <button
                  type="button"
                  className="booking-button"
                  disabled={pending !== null}
                  onClick={() => void runAction('reject')}
                >
                  {pending === 'reject' ? '拒绝中…' : '拒绝预约'}
                </button>
              )}
              {permissions.canCancel && (
                <button
                  type="button"
                  className="booking-button booking-button--danger"
                  disabled={pending !== null}
                  onClick={() => void runAction('cancel')}
                >
                  {pending === 'cancel' ? '取消中…' : '取消预约'}
                </button>
              )}
            </div>
          ) : (
            !notice && (
              <p className="booking-notice">
                {isTerminalStatus(booking.status)
                  ? '此预约已结束，无法继续操作。'
                  : '当前身份没有可执行的操作。'}
              </p>
            )
          )}
        </>
      )}
    </section>
  );
}
