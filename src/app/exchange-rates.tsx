import { useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { DataStatus } from '@/components/DataStatus';
import { LoadError, LoadingSkeleton } from '@/components/FeedPlaceholder';
import { MessageView } from '@/components/MessageView';
import { Screen } from '@/components/Screen';
import { Converter } from '@/exchange/Converter';
import { RateDateField } from '@/exchange/RateDateField';
import { useRateDatePicker } from '@/exchange/RateDatePicker';
import { chooseRateDate, isListFor, rateDateOf, toDisplayDate } from '@/exchange/rateDate';
import { RateRow, RateTableHeader } from '@/exchange/RateRow';
import { useExchangeRates } from '@/exchange/useExchangeRates';
import { formatDataDate } from '@/format/format';
import { useTexts } from '@/i18n/language';
import { openLink } from '@/navigation/openLink';
import { spacing } from '@/theme';

const SOURCE_URL = 'https://www.nbrm.mk/kursna_lista.nspx';

export default function ExchangeRatesScreen() {
  const t = useTexts();
  const [chosenDate, setChosenDate] = useState<Date | null>(null);
  const { data, isPending, isError, dataUpdatedAt, refetch } = useExchangeRates(chosenDate);
  const [refreshing, setRefreshing] = useState(false);

  const today = new Date();
  const rateDate = rateDateOf(chosenDate, today);
  const picker = useRateDatePicker({
    value: rateDate,
    maximumDate: today,
    onPick: (date) => setChosenDate(chooseRateDate(date)),
  });

  const refresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const listDate = data ? formatDataDate(data.date, t) : null;

  return (
    <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
      {chosenDate === null ? <DataStatus updatedAt={dataUpdatedAt} isOffline={isError} /> : null}
      <RateDateField
        chosenDate={toDisplayDate(rateDate)}
        listDate={listDate}
        onPress={picker.open}
        onToday={chosenDate === null ? undefined : () => setChosenDate(null)}
      />
      {picker.sheet}

      {data === undefined && isPending ? <LoadingSkeleton /> : null}
      {data === undefined && !isPending ? <LoadError onRetry={refetch} /> : null}
      {data === null ? <MessageView icon="calendar" title={t.noRatesForDate} /> : null}

      {data ? (
        <>
          {isListFor(data.date, rateDate) ? null : (
            <AppText variant="caption" accessibilityLiveRegion="polite">
              {t.earlierListShown(listDate ?? '')}
            </AppText>
          )}
          <Converter rates={data.rates} />
          <View style={styles.titles}>
            <AppText variant="heading" accessibilityRole="header">
              {t.middleRate}
            </AppText>
            {data.number === null ? null : (
              <AppText variant="label">{t.rateListNumber(data.number)}</AppText>
            )}
          </View>
          <View>
            <RateTableHeader />
            {data.rates.map((rate) => (
              <RateRow key={rate.code} rate={rate} listDate={listDate ?? ''} />
            ))}
          </View>
          <AppText
            variant="caption"
            color="link"
            accessibilityRole="link"
            onPress={() => openLink(SOURCE_URL)}>
            {t.sourceRates}
          </AppText>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  titles: { gap: spacing.xs },
});
