import type { ReactNode } from 'react';
import { ModulePlaceholder } from '../../shared/ui/ModulePlaceholder';

export function ExplorePage() {
  return <ModulePlaceholder title="探索技能" owner="A" />;
}

export function PublishPage() {
  return <ModulePlaceholder title="发布技能或需求" owner="A" />;
}

export function ListingDetailPage({ bookingRequest }: { bookingRequest: ReactNode }) {
  return (
    <ModulePlaceholder title="技能信息详情" owner="A">
      {bookingRequest}
    </ModulePlaceholder>
  );
}

export function MyListingsPanel() {
  return <ModulePlaceholder title="我的发布" owner="A" />;
}
