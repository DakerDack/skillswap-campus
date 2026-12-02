import type { ReactNode } from 'react';
import { ModulePlaceholder } from '../../shared/ui/ModulePlaceholder';

export function BookingsPage() {
  return <ModulePlaceholder title="我的预约" owner="C" />;
}

export function BookingDetailPage({
  bookingActions,
}: {
  bookingActions: (onChanged: () => void) => ReactNode;
}) {
  return (
    <ModulePlaceholder title="预约详情" owner="C">
      {bookingActions(() => undefined)}
    </ModulePlaceholder>
  );
}

export function BookingHistoryPanel() {
  return <ModulePlaceholder title="互助历史" owner="C" />;
}
