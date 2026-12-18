import { useRouter } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { useDeposits, useLoans } from '@/api/hooks';
import type { Offer } from '@/api/types';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { ChoiceGroup } from '@/components/ChoiceGroup';
import { DataStatus } from '@/components/DataStatus';
import { LoadError, LoadingSkeleton } from '@/components/FeedPlaceholder';
import { MessageView } from '@/components/MessageView';
import { Screen } from '@/components/Screen';
import { SourceNote } from '@/components/SourceNote';
import { useTexts, type Texts } from '@/i18n/language';
import { FilterSheet } from '@/offers/FilterSheet';
import { OfferCard } from '@/offers/OfferCard';
import { SortSheet } from '@/offers/SortSheet';
import {
  countSavedFilters,
  defaultSavedSort,
  emptySavedFilters,
  filterSaved,
  resolveSaved,
  rowBank,
  rowCategory,
  savedBankOptions,
  savedCategoryOptions,
  sortSaved,
  type SavedFilters,
  type SavedRow,
  type SavedSortKey,
} from '@/saved/savedList';
import { useSaved } from '@/saved/SavedProvider';
import { colors, themed, radius, spacing } from '@/theme';

const sortOptions = (t: Texts): readonly { key: SavedSortKey; label: string }[] => [
  { key: 'savedAt', label: t.dateSaved },
  { key: 'totalCostRate', label: t.totalCostRateSort },
  { key: 'nominalRate', label: t.nominalRateShort },
  { key: 'amount', label: t.amount },
];

const toggleItem = (items: readonly string[], item: string): string[] =>
  items.includes(item) ? items.filter((value) => value !== item) : [...items, item];

export default function SavedOffersScreen() {
  const t = useTexts();
  const router = useRouter();
  const loans = useLoans();
  const deposits = useDeposits();
  const { saved, remove } = useSaved();
  const [filters, setFilters] = useState<SavedFilters>(emptySavedFilters);
  const [sort, setSort] = useState(defaultSavedSort);
  const [openSheet, setOpenSheet] = useState<'filters' | 'sort' | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const needsLoans = saved.some(({ kind }) => kind === 'loan');
  const needsDeposits = saved.some(({ kind }) => kind === 'deposit');
  const loansReady = !needsLoans || loans.data !== undefined;
  const depositsReady = !needsDeposits || deposits.data !== undefined;
  const isPending = (needsLoans && loans.isPending) || (needsDeposits && deposits.isPending);
  const offers: Offer[] = [...(loans.data ?? []), ...(deposits.data ?? [])];
  const rows = loansReady && depositsReady ? resolveSaved(saved, offers) : [];
  const shown = sortSaved(filterSaved(rows, filters, t), sort);
  const updatedAt = Math.max(needsLoans ? loans.dataUpdatedAt : 0, needsDeposits ? deposits.dataUpdatedAt : 0);
  const isOffline = (needsLoans && loans.isError) || (needsDeposits && deposits.isError);
  const sortLabel = sortOptions(t).find(({ key }) => key === sort.key)?.label ?? '';
  const activeFilters = countSavedFilters(filters);

  const refresh = async () => {
    setRefreshing(true);
    await Promise.all([needsLoans ? loans.refetch() : null, needsDeposits ? deposits.refetch() : null]);
    setRefreshing(false);
  };

  const openOffer = ({ kind, id }: Offer) =>
    router.push({
      pathname: kind === 'loan' ? '/loan/[id]' : '/deposit/[id]',
      params: { id: String(id) },
    });

  const body = () => {
    if (saved.length === 0) {
      return <MessageView icon="heart" title={t.noSavedOffers} message={t.savedOffersHelp} />;
    }
    if (!loansReady || !depositsReady) {
      return isPending ? <LoadingSkeleton /> : <LoadError onRetry={refresh} />;
    }
    return (
      <>
        <DataStatus updatedAt={updatedAt} isOffline={isOffline} />
        <AppText variant="caption" muted>
          {t.savedOffersDataNote}
        </AppText>
        <View style={styles.actions}>
          <Button
            title={activeFilters > 0 ? t.filtersCount(activeFilters) : t.filters}
            icon="filter"
            variant="secondary"
            onPress={() => setOpenSheet('filters')}
          />
          <View style={styles.grow}>
            <Button
              title={sortLabel}
              icon={sort.direction === 'asc' ? 'ascending' : 'descending'}
              variant="secondary"
              accessibilityLabel={t.sortingLabel(
                sortLabel,
                (sort.direction === 'asc' ? t.ascending : t.descending).toLowerCase(),
              )}
              onPress={() => setOpenSheet('sort')}
            />
          </View>
        </View>
        <AppText variant="label" accessibilityLiveRegion="polite">
          {t.offerCount(shown.length)}
        </AppText>
        {shown.length === 0 ? (
          <View>
            <MessageView icon="search" title={t.noOffersForFilters} />
            <Button
              title={t.clearFilters}
              variant="secondary"
              onPress={() => setFilters(emptySavedFilters)}
            />
          </View>
        ) : (
          shown.map((row) => {
            const key = `${row.entry.kind}-${row.entry.id}`;
            const { offer } = row;
            return offer ? (
              <OfferCard key={key} offer={offer} onPress={() => openOffer(offer)} />
            ) : (
              <GoneCard key={key} row={row} onRemove={() => remove(row.entry)} />
            );
          })
        )}
        <SourceNote />
      </>
    );
  };

  return (
    <>
      <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
        <View style={styles.content}>{body()}</View>
      </Screen>
      <FilterSheet
        visible={openSheet === 'filters'}
        resultCount={shown.length}
        onClear={() => setFilters(emptySavedFilters)}
        onClose={() => setOpenSheet(null)}>
        <ChoiceGroup
          title={t.offerKind}
          choices={[
            { label: t.loans, value: 'loan' as const },
            { label: t.deposits, value: 'deposit' as const },
          ]}
          isSelected={(kind) => kind === filters.kind}
          onSelect={(kind) =>
            setFilters({ ...filters, kind: filters.kind === kind ? null : kind, categories: [] })
          }
        />
        <ChoiceGroup
          title={t.compareCategory}
          choices={savedCategoryOptions(rows, filters.kind, t).map((category) => ({
            label: category,
            value: category,
          }))}
          isSelected={(category) => filters.categories.includes(category)}
          onSelect={(category) =>
            setFilters({ ...filters, categories: toggleItem(filters.categories, category) })
          }
        />
        <ChoiceGroup
          title={t.institution}
          choices={savedBankOptions(rows).map((bank) => ({ label: bank, value: bank }))}
          isSelected={(bank) => filters.banks.includes(bank)}
          onSelect={(bank) => setFilters({ ...filters, banks: toggleItem(filters.banks, bank) })}
        />
      </FilterSheet>
      <SortSheet
        visible={openSheet === 'sort'}
        options={sortOptions(t)}
        sort={sort}
        onChange={setSort}
        onClose={() => setOpenSheet(null)}
      />
    </>
  );
}

function GoneCard({ row, onRemove }: { row: SavedRow; onRemove: () => void }) {
  const t = useTexts();
  const bank = rowBank(row) ?? t.noData;
  const category = rowCategory(row, t);
  return (
    <View style={styles.gone}>
      <AppText variant="bodyStrong" color="navy">
        {bank}
      </AppText>
      {category ? (
        <AppText variant="caption" muted>
          {category}
        </AppText>
      ) : null}
      <AppText variant="label">{t.savedOfferGone}</AppText>
      <Button title={t.removeIt} variant="secondary" icon="remove" onPress={onRemove} />
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  content: { gap: spacing.md },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  grow: { flexGrow: 1 },
  gone: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgLight,
  },
}));
