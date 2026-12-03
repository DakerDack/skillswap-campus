export function BookingActions({ bookingId }: { bookingId: string; onChanged: () => void }) {
  return (
    <section aria-label="预约响应">
      <p>接受、拒绝及取消入口（B）：预约 {bookingId}，交互待实现。</p>
    </section>
  );
}
