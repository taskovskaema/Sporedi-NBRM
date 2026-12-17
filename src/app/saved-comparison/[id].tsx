import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { RefreshControl } from 'react-native';

import { useDeposits, useLoans } from '@/api/hooks';
import type { Offer } from '@/api/types';
import { buildExportTable } from '@/comparisons/exportTable';
import { ComparisonTable } from '@/comparisons/ComparisonTable';
import { formatSavedAt, viewComparison } from '@/comparisons/comparisons';
import { useComparisons } from '@/comparisons/ComparisonsProvider';
import { ExportSheet } from '@/comparisons/ExportSheet';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { DataStatus } from '@/components/DataStatus';
import { LoadError, LoadingSkeleton } from '@/components/FeedPlaceholder';
import { MessageView } from '@/components/MessageView';
import { Notice } from '@/components/Notice';
import { Screen } from '@/components/Screen';
import { SourceNote } from '@/components/SourceNote';
import { useTexts } from '@/i18n/language';
import { useSaved } from '@/saved/SavedProvider';

export default function SavedComparisonScreen() {
  const t = useTexts();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { comparisons } = useComparisons();
  const comparison = comparisons.find((item) => item.id === id);
  const loans = useLoans();
  const deposits = useDeposits();
  const feed = comparison?.kind === 'deposit' ? deposits : loans;
  const [exporting, setExporting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { saveAll } = useSaved();
  const [savedAllMessage, setSavedAllMessage] = useState<string | null>(null);

  if (!comparison) {
    return (
      <Screen>
        <MessageView icon="warning" title={t.comparisonNotFound} />
      </Screen>
    );
  }

  const live: readonly Offer[] | undefined = feed.data;
  const view = live ? viewComparison(comparison.offers, live, comparison.savedAt, t) : null;

  const refresh = async () => {
    setRefreshing(true);
    await feed.refetch();
    setRefreshing(false);
  };

  return (
    <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
      <Stack.Screen options={{ title: comparison.name }} />
      <AppText variant="heading">{comparison.name}</AppText>
      <AppText variant="caption" muted>
        {`${comparison.kind === 'loan' ? t.loans : t.deposits} · ${t.comparisonSavedAt(formatSavedAt(comparison.savedAt))}`}
      </AppText>
      {view ? (
        <>
          <DataStatus updatedAt={feed.dataUpdatedAt} isOffline={feed.isError} />
          <AppText variant="caption" muted>
            {t.savedComparisonDataNote}
          </AppText>
          <ComparisonTable view={view} />
          <Button
            title={t.saveAllOffers}
            icon="heart"
            variant="secondary"
            onPress={() => {
              const result = saveAll(view.offers.map(({ current, snapshot }) => current ?? snapshot));
              setSavedAllMessage(t.savedAllOffers(result.added, result.skipped));
            }}
          />
          {savedAllMessage ? <Notice message={savedAllMessage} /> : null}
          <Button title={t.exportComparison} icon="share" onPress={() => setExporting(true)} />
          <SourceNote />
          <ExportSheet
            visible={exporting}
            table={() => buildExportTable(view, comparison.name, t)}
            onClose={() => setExporting(false)}
          />
        </>
      ) : feed.isPending ? (
        <LoadingSkeleton />
      ) : (
        <LoadError onRetry={refresh} />
      )}
    </Screen>
  );
}
