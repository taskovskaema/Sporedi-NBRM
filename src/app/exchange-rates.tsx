import { useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { DataStatus } from '@/components/DataStatus';
import { LoadError, LoadingSkeleton } from '@/components/FeedPlaceholder';
import { Screen } from '@/components/Screen';
import { Converter } from '@/exchange/Converter';
import { RateDateField } from '@/exchange/RateDateField';
import { RateRow, RateTableHeader } from '@/exchange/RateRow';
import { useExchangeRates } from '@/exchange/useExchangeRates';
import { formatDataDate } from '@/format/format';
import { useTexts } from '@/i18n/language';
import { openLink } from '@/navigation/openLink';
import { spacing } from '@/theme';

const SOURCE_URL = 'https://www.nbrm.mk/kursna_lista.nspx';

const isToday = (date: string) => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return date.startsWith(`${now.getFullYear()}-${month}-${day}`);
};

export default function ExchangeRatesScreen() {
  const t = useTexts();
  const { data, isPending, isError, dataUpdatedAt, refetch } = useExchangeRates();
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (!data) {
    return (
      <Screen>{isPending ? <LoadingSkeleton /> : <LoadError onRetry={refetch} />}</Screen>
    );
  }

  const listDate = formatDataDate(data.date, t);

  return (
    <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
      <DataStatus updatedAt={dataUpdatedAt} isOffline={isError} />
      <RateDateField chosenDate={listDate} listDate={listDate} />
      {isToday(data.date) ? null : <AppText variant="caption">{t.noRatesToday}</AppText>}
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
          <RateRow key={rate.code} rate={rate} listDate={listDate} />
        ))}
      </View>
      <AppText
        variant="caption"
        color="link"
        accessibilityRole="link"
        onPress={() => openLink(SOURCE_URL)}>
        {t.sourceRates}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  titles: { gap: spacing.xs },
});
