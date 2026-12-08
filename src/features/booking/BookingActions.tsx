import { useEffect, useRef, useState } from 'react';
import type { ApiErrorCode, Booking } from '../../shared/contracts';
import { useApi, useSession } from '../../shared/session';
import { CreativeFeedback } from '../../shared/ui/creative/CreativeFeedback';
import { getBookingPermissions, isTerminalStatus } from './logic';
import './booking.css';

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; code: ApiErrorCode; message: string }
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
  const [readVersion, setReadVersion] = useState(0);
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
          : { status: 'error', code: result.error.code, message: result.error.message },
      );
    });
    return () => {
      cancelled = true;
    };
  }, [api, bookingId, activeUserId, readVersion]);

  function retryBooking() {
    setLoad({ status: 'loading' });
    setReadVersion((version) => version + 1);
  }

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
        <CreativeFeedback kind="loading">正在加载预约操作…</CreativeFeedback>
      )}

      {load.status === 'error' && (
        <CreativeFeedback
          kind="error"
          onRetry={load.code === 'NETWORK_ERROR' ? retryBooking : undefined}
        >
          {load.message}
        </CreativeFeedback>
      )}

      {booking && (
        <>
          {actionError && <CreativeFeedback kind="error">{actionError}</CreativeFeedback>}

          {notice && <CreativeFeedback kind="success">{notice}</CreativeFeedback>}

          {canAct ? (
            <div className="booking-buttons">
              {permissions.canAccept && (
                <button
                  type="button"
                  className="creative-action is-primary"
                  disabled={pending !== null}
                  aria-busy={pending === 'accept'}
                  onClick={() => void runAction('accept')}
                >
                  <span className="creative-action-label">
                    {pending === 'accept' ? '接受中…' : '接受预约'}
                  </span>
                  <span className="creative-action-icon" aria-hidden="true">
                    {pending === 'accept' ? '…' : '↗'}
                  </span>
                </button>
              )}
              {permissions.canReject && (
                <button
                  type="button"
                  className="creative-action is-secondary"
                  disabled={pending !== null}
                  aria-busy={pending === 'reject'}
                  onClick={() => void runAction('reject')}
                >
                  <span className="creative-reset-icon" aria-hidden="true">
                    ×
                  </span>
                  <span className="creative-action-label">
                    {pending === 'reject' ? '拒绝中…' : '拒绝预约'}
                  </span>
                </button>
              )}
              {permissions.canCancel && (
                <button
                  type="button"
                  className="creative-action is-secondary booking-action--danger"
                  disabled={pending !== null}
                  aria-busy={pending === 'cancel'}
                  onClick={() => void runAction('cancel')}
                >
                  <span className="creative-reset-icon" aria-hidden="true">
                    ↶
                  </span>
                  <span className="creative-action-label">
                    {pending === 'cancel' ? '取消中…' : '取消预约'}
                  </span>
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
