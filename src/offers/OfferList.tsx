import { useRouter } from 'expo-router';
import { useState, type ReactElement, type ReactNode } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import type { Offer } from '@/api/types';
import { Button } from '@/components/Button';
import { LoadError, LoadingSkeleton } from '@/components/FeedPlaceholder';
import { MessageView } from '@/components/MessageView';
import { SourceNote } from '@/components/SourceNote';
import { useTexts } from '@/i18n/language';
import { colors, themed, spacing } from '@/theme';

import { OfferCard } from './OfferCard';

export type OfferFeed = {
  isPending: boolean;
  isError: boolean;
  dataUpdatedAt: number;
  refetch: () => Promise<unknown>;
};

type OfferListProps<Item extends Offer> = {
  feed: OfferFeed;
  offers: readonly Item[];
  header: ReactElement;
  footer?: ReactNode;
  emptyTitle?: string;
  onClearFilters: () => void;
  renderExtra?: (offer: Item) => ReactNode;
  onOpen?: (offer: Item) => void;
};

export function OfferList<Item extends Offer>(props: OfferListProps<Item>) {
  const t = useTexts();
  const { feed, offers, header, footer, emptyTitle, renderExtra, onOpen } = props;
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const hasData = feed.dataUpdatedAt > 0;

  const refresh = async () => {
    setRefreshing(true);
    await feed.refetch();
    setRefreshing(false);
  };

  const openOffer = (offer: Item) => {
    onOpen?.(offer);
    router.push({
      pathname: offer.kind === 'loan' ? '/loan/[id]' : '/deposit/[id]',
      params: { id: String(offer.id) },
    });
  };

  const renderEmpty = () => {
    if (feed.isPending) {
      return <LoadingSkeleton />;
    }
    if (!hasData) {
      return <LoadError onRetry={refresh} />;
    }
    return (
      <View>
        <MessageView icon="search" title={emptyTitle ?? t.noOffersForFilters} />
        <Button title={t.clearFilters} variant="secondary" onPress={props.onClearFilters} />
      </View>
    );
  };

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      data={offers}
      keyExtractor={({ id }) => String(id)}
      refreshing={refreshing}
      onRefresh={refresh}
      initialNumToRender={6}
      ListEmptyComponent={renderEmpty()}
      ListHeaderComponent={header}
      ListFooterComponent={
        offers.length > 0 ? (
          <View style={styles.footer}>
            {footer}
            <SourceNote />
          </View>
        ) : undefined
      }
      renderItem={({ item }) => (
        <OfferCard offer={item} onPress={() => openOffer(item)}>
          {renderExtra?.(item)}
        </OfferCard>
      )}
    />
  );
}

const styles = themed(() => StyleSheet.create({
  list: { flex: 1, backgroundColor: colors.surface },
  content: { padding: spacing.lg, gap: spacing.md },
  footer: { gap: spacing.md },
}));
