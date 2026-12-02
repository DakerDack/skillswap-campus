export function BookingRequest({ listingId }: { listingId: string }) {
  return (
    <section aria-label="预约申请">
      <p>预约申请入口（B）：帖子 {listingId}，交互待实现。</p>
    </section>
  );
}

export function BookingActions({ bookingId }: { bookingId: string; onChanged: () => void }) {
  return (
    <section aria-label="预约响应">
      <p>接受、拒绝及取消入口（B）：预约 {bookingId}，交互待实现。</p>
    </section>
  );
}
