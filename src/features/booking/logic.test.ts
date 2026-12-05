import { describe, expect, it } from 'vitest';
import {
  formatLocalDateTime,
  getBookingPermissions,
  isTerminalStatus,
  parseLocalDateTime,
  toLocalInputValue,
  validateScheduledAt,
} from './logic';

describe('parseLocalDateTime / toLocalInputValue', () => {
  it('把 datetime-local 字符串按本地时间解析', () => {
    const date = parseLocalDateTime('2026-12-05T10:30');
    expect(date).not.toBeNull();
    expect(date?.getFullYear()).toBe(2026);
    expect(date?.getMonth()).toBe(11);
    expect(date?.getDate()).toBe(5);
    expect(date?.getHours()).toBe(10);
    expect(date?.getMinutes()).toBe(30);
  });

  it('空值和非法值返回 null', () => {
    expect(parseLocalDateTime('')).toBeNull();
    expect(parseLocalDateTime('not-a-date')).toBeNull();
  });

  it('toLocalInputValue 输出 YYYY-MM-DDTHH:mm 且可往返', () => {
    const source = new Date(2026, 11, 5, 9, 7);
    const value = toLocalInputValue(source);
    expect(value).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
    const parsed = parseLocalDateTime(value);
    expect(parsed?.getTime()).toBe(source.getTime());
  });
});

describe('validateScheduledAt', () => {
  const now = new Date(2026, 11, 4, 10, 0);

  it('拒绝空值', () => {
    expect(validateScheduledAt('', now)).toEqual({
      ok: false,
      message: '请选择有效的预约时间。',
    });
  });

  it('拒绝非法时间', () => {
    expect(validateScheduledAt('2026-99-99T99:99', now)).toEqual({
      ok: false,
      message: '请选择有效的预约时间。',
    });
  });

  it('拒绝等于或早于当前时间', () => {
    expect(validateScheduledAt(toLocalInputValue(now), now)).toEqual({
      ok: false,
      message: '预约时间必须晚于当前时间。',
    });
    const past = new Date(now.getTime() - 3_600_000);
    expect(validateScheduledAt(toLocalInputValue(past), now)).toEqual({
      ok: false,
      message: '预约时间必须晚于当前时间。',
    });
  });

  it('接受未来时间并返回 UTC ISO', () => {
    const future = new Date(now.getTime() + 2 * 3_600_000);
    const result = validateScheduledAt(toLocalInputValue(future), now);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.iso.endsWith('Z')).toBe(true);
    const parsed = new Date(result.iso);
    expect(parsed.toISOString()).toBe(result.iso);
    expect(Math.abs(parsed.getTime() - future.getTime())).toBeLessThan(60_000);
  });
});

describe('getBookingPermissions', () => {
  const booking = { senderId: 'demo-b', receiverId: 'demo-a' };

  it('PENDING：仅 receiver 可接受/拒绝，仅 sender 可取消', () => {
    const pending = { ...booking, status: 'PENDING' as const };
    expect(getBookingPermissions(pending, 'demo-a')).toEqual({
      canAccept: true,
      canReject: true,
      canCancel: false,
    });
    expect(getBookingPermissions(pending, 'demo-b')).toEqual({
      canAccept: false,
      canReject: false,
      canCancel: true,
    });
  });

  it('PENDING：无关身份没有任何操作', () => {
    expect(getBookingPermissions({ ...booking, status: 'PENDING' }, 'demo-c')).toEqual({
      canAccept: false,
      canReject: false,
      canCancel: false,
    });
  });

  it('ACCEPTED：双方都可以取消，不能再次接受/拒绝', () => {
    const accepted = { ...booking, status: 'ACCEPTED' as const };
    for (const user of ['demo-a', 'demo-b']) {
      expect(getBookingPermissions(accepted, user)).toEqual({
        canAccept: false,
        canReject: false,
        canCancel: true,
      });
    }
  });

  it('终态不可再操作', () => {
    for (const status of ['REJECTED', 'CANCELLED', 'COMPLETED'] as const) {
      for (const user of ['demo-a', 'demo-b']) {
        expect(getBookingPermissions({ ...booking, status }, user)).toEqual({
          canAccept: false,
          canReject: false,
          canCancel: false,
        });
      }
    }
  });
});

describe('isTerminalStatus', () => {
  it('只有 REJECTED / CANCELLED / COMPLETED 是终态', () => {
    expect(isTerminalStatus('REJECTED')).toBe(true);
    expect(isTerminalStatus('CANCELLED')).toBe(true);
    expect(isTerminalStatus('COMPLETED')).toBe(true);
    expect(isTerminalStatus('PENDING')).toBe(false);
    expect(isTerminalStatus('ACCEPTED')).toBe(false);
  });
});

describe('formatLocalDateTime', () => {
  it('格式化有效 ISO 时间', () => {
    const formatted = formatLocalDateTime('2026-12-04T02:00:00.000Z');
    expect(formatted).toContain('2026');
  });

  it('非法输入原样返回', () => {
    expect(formatLocalDateTime('not-a-date')).toBe('not-a-date');
  });
});
