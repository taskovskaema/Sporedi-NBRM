import type { Offer } from '@/api/types';
import { LoadError, LoadingSkeleton } from '@/components/FeedPlaceholder';
import { MessageView } from '@/components/MessageView';
import { Screen } from '@/components/Screen';

import { OfferDetail } from './OfferDetail';

type OfferDetailScreenProps = {
  id: string;
  feed: { data?: readonly Offer[]; isPending: boolean; refetch: () => unknown };
};

export function OfferDetailScreen({ id, feed }: OfferDetailScreenProps) {
  const offer = feed.data?.find((item) => String(item.id) === id);

  if (offer) {
    return <OfferDetail offer={offer} />;
  }
  return (
    <Screen>
      {feed.isPending ? <LoadingSkeleton /> : null}
      {!feed.isPending && !feed.data ? <LoadError onRetry={feed.refetch} /> : null}
      {feed.data ? (
        <MessageView
          icon="search"
          title="Понудата повеќе не е достапна"
          message="Податоците се ажурирани. Вратете се на листата на понуди."
        />
      ) : null}
    </Screen>
  );
}
