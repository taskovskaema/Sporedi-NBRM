import { StyleSheet, View } from 'react-native';

import type { Offer } from '@/api/types';
import { LoadError, LoadingSkeleton } from '@/components/FeedPlaceholder';
import { MessageView } from '@/components/MessageView';
import { OfflineNotice } from '@/components/OfflineNotice';
import { Screen } from '@/components/Screen';
import { useTexts } from '@/i18n/language';
import { colors, themed } from '@/theme';

import { DetailsTopBar } from './details/DetailsTopBar';
import { OfferDetails } from './details/OfferDetails';

type OfferDetailScreenProps = {
  id: string;
  kind: Offer['kind'];
  feed: { data?: readonly Offer[]; isPending: boolean; isError: boolean; dataUpdatedAt: number; refetch: () => unknown };
};

export function OfferDetailScreen({ id, kind, feed }: OfferDetailScreenProps) {
  const t = useTexts();
  const offer = feed.data?.find((item) => String(item.id) === id && item.kind === kind);

  if (offer) {
    return <OfferDetails offer={offer} status={<OfflineNotice feed={feed} />} />;
  }
  return (
    <View style={styles.fill}>
      <DetailsTopBar kind={kind} offer={null} />
      <Screen>
        {feed.isPending ? <LoadingSkeleton /> : null}
        {!feed.isPending && !feed.data ? <LoadError onRetry={feed.refetch} /> : null}
        {feed.data ? <MessageView icon="search" title={t.offerGone} message={t.offerGoneHelp} /> : null}
      </Screen>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.surface },
}));
