import { FlatList, StyleSheet, View } from 'react-native';

import { useDeposits } from '@/api/hooks';
import { AppText } from '@/components/AppText';
import { DataStatus } from '@/components/DataStatus';
import { formatRate } from '@/format/format';
import { spacing } from '@/theme';

export default function DepositsScreen() {
  const { data = [], dataUpdatedAt, isError, isFetching, refetch } = useDeposits();

  return (
    <FlatList
      data={data}
      keyExtractor={(offer) => String(offer.id)}
      contentContainerStyle={styles.content}
      refreshing={isFetching}
      onRefresh={refetch}
      ListHeaderComponent={<DataStatus updatedAt={dataUpdatedAt} isOffline={isError} />}
      renderItem={({ item }) => (
        <View>
          <AppText variant="bodyStrong">{item.bankName}</AppText>
          <AppText>
            {item.rateType} · {formatRate(item.nominalRate)}
          </AppText>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({ content: { padding: spacing.lg, gap: spacing.md } });
