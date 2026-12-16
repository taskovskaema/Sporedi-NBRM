import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import type { Offer } from '@/api/types';
import { CompareToggle } from '@/compare/CompareToggle';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { DataStatus } from '@/components/DataStatus';
import { LoadError, LoadingSkeleton } from '@/components/FeedPlaceholder';
import { MessageView } from '@/components/MessageView';
import { SourceNote } from '@/components/SourceNote';
import { useTexts } from '@/i18n/language';
import { colors, spacing } from '@/theme';

import { OfferCard } from './OfferCard';
import type { SortOption, SortState } from './sorting';
import { useBankDirectory } from './useBankDirectory';

type OfferFeed = {
  isPending: boolean;
  isError: boolean;
  dataUpdatedAt: number;
  refetch: () => Promise<unknown>;
};

type OfferListProps = {
  feed: OfferFeed;
  offers: readonly Offer[];
  sort: SortState;
  sortOptions: readonly SortOption[];
  activeFilterCount: number;
  onOpenFilters: () => void;
  onOpenSort: () => void;
  onClearFilters: () => void;
};

export function OfferList(props: OfferListProps) {
  const t = useTexts();
  const { feed, offers, sort, sortOptions, activeFilterCount } = props;
  const router = useRouter();
  const { shortName } = useBankDirectory();
  const [refreshing, setRefreshing] = useState(false);
  const hasData = feed.dataUpdatedAt > 0;
  const sortLabel = sortOptions.find(({ key }) => key === sort.key)?.label ?? '';
  const directionLabel = sort.direction === 'asc' ? t.ascending : t.descending;

  const refresh = async () => {
    setRefreshing(true);
    await feed.refetch();
    setRefreshing(false);
  };

  const openOffer = ({ kind, id }: Offer) =>
    router.push({
      pathname: kind === 'loan' ? '/loan/[id]' : '/deposit/[id]',
      params: { id: String(id) },
    });

  const renderEmpty = () => {
    if (feed.isPending) {
      return <LoadingSkeleton />;
    }
    if (!hasData) {
      return <LoadError onRetry={refresh} />;
    }
    return (
      <View>
        <MessageView icon="search" title={t.noOffersForFilters} />
        <Button title={t.clearFilters} variant="secondary" onPress={props.onClearFilters} />
      </View>
    );
  };

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.content}
      data={offers}
      keyExtractor={({ id }) => String(id)}
      refreshing={refreshing}
      onRefresh={refresh}
      initialNumToRender={6}
      ListEmptyComponent={renderEmpty()}
      ListFooterComponent={offers.length > 0 ? <SourceNote /> : undefined}
      ListHeaderComponent={
        <View style={styles.header}>
          <DataStatus updatedAt={feed.dataUpdatedAt} isOffline={feed.isError} />
          <View style={styles.actions}>
            <Button
              title={activeFilterCount > 0 ? t.filtersCount(activeFilterCount) : t.filters}
              icon="filter"
              variant="secondary"
              onPress={props.onOpenFilters}
            />
            <View style={styles.sortButton}>
              <Button
                title={sortLabel}
                icon={sort.direction === 'asc' ? 'ascending' : 'descending'}
                variant="secondary"
                accessibilityLabel={t.sortingLabel(sortLabel, directionLabel.toLowerCase())}
                onPress={props.onOpenSort}
              />
            </View>
          </View>
          {hasData ? (
            <AppText variant="label" accessibilityLiveRegion="polite">
              {t.offerCount(offers.length)}
            </AppText>
          ) : null}
        </View>
      }
      renderItem={({ item }) => (
        <OfferCard
          offer={item}
          shortName={shortName(item.bankName)}
          onPress={() => openOffer(item)}
          action={<CompareToggle offer={item} />}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: colors.white },
  content: { padding: spacing.lg, gap: spacing.md },
  header: { gap: spacing.md },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  sortButton: { flexGrow: 1 },
});
