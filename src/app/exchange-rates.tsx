import { useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { DataStatus } from '@/components/DataStatus';
import { LoadError, LoadingSkeleton } from '@/components/FeedPlaceholder';
import { Screen } from '@/components/Screen';
import { Converter } from '@/exchange/Converter';
import { RateRow } from '@/exchange/RateRow';
import { useExchangeRates } from '@/exchange/useExchangeRates';
import { formatDataDate } from '@/format/format';
import { openLink } from '@/navigation/openLink';

const SOURCE_URL = 'https://www.nbrm.mk/kursna_lista.nspx';

const isToday = (date: string) => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return date.startsWith(`${now.getFullYear()}-${month}-${day}`);
};

export default function ExchangeRatesScreen() {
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

  return (
    <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
      <DataStatus updatedAt={dataUpdatedAt} isOffline={isError} />
      <Converter rates={data.rates} />
      <View>
        <AppText variant="heading" accessibilityRole="header">
          Среден курс на Народната банка
        </AppText>
        <AppText variant="label">
          Курсна листа{data.number === null ? '' : ` бр. ${data.number}`} за{' '}
          {formatDataDate(data.date)}
        </AppText>
        {isToday(data.date) ? null : (
          <AppText variant="caption">
            За денес нема објавена листа. Прикажана е последната објавена.
          </AppText>
        )}
        {data.rates.map((rate) => (
          <RateRow key={rate.code} rate={rate} />
        ))}
      </View>
      <AppText
        variant="caption"
        color="link"
        accessibilityRole="link"
        onPress={() => openLink(SOURCE_URL)}>
        Извор: Народна банка, www.nbrm.mk
      </AppText>
    </Screen>
  );
}
