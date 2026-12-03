import { BOOKING_DURATION_MINUTES, type BookingStatus } from '../../shared/contracts';

const pad = (value: number) => String(value).padStart(2, '0');

/** 将 Date 转成 <input type="datetime-local"> 需要的本地时间字符串。 */
export function toLocalInputValue(date: Date): string {
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${date.getFullYear()}-${month}-${day}T${hours}:${minutes}`;
}

/** 按浏览器本地时区解析 datetime-local 的值。 */
export function parseLocalDateTime(value: string): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export type ScheduledAtValidation = { ok: true; iso: string } | { ok: false; message: string };

/** 预约时间必须有效且晚于当前时刻；通过后转换为 UTC ISO 提交。 */
export function validateScheduledAt(value: string, now: Date = new Date()): ScheduledAtValidation {
  const date = parseLocalDateTime(value);
  if (!date) {
    return { ok: false, message: '请选择有效的预约时间。' };
  }
  if (date.getTime() <= now.getTime()) {
    return { ok: false, message: '预约时间必须晚于当前时间。' };
  }
  return { ok: true, iso: date.toISOString() };
}

const dateTimeFormatter = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

/** 以浏览器本地时区展示 ISO 时间。 */
export function formatLocalDateTime(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : dateTimeFormatter.format(date);
}

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  PENDING: '待处理',
  ACCEPTED: '已接受',
  REJECTED: '已拒绝',
  CANCELLED: '已取消',
  COMPLETED: '已完成',
};

export const BOOKING_DURATION_LABEL = `${BOOKING_DURATION_MINUTES} 分钟`;
