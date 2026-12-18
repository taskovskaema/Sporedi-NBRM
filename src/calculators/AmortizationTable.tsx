import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { FullScreenModal } from '@/components/FullScreenModal';
import type { AmortizationRow } from '@/finance/loan';
import { formatNumber } from '@/format/format';
import { useTexts } from '@/i18n/language';
import { colors, themed, spacing, useLargeText } from '@/theme';

type AmortizationTableProps = {
  visible: boolean;
  rows: readonly AmortizationRow[];
  onClose: () => void;
};

export function AmortizationTable({ visible, rows, onClose }: AmortizationTableProps) {
  const t = useTexts();
  const headings = [t.interest, t.principal, t.balance];
  const insets = useSafeAreaInsets();
  const stacked = useLargeText();

  return (
    <FullScreenModal visible={visible} title={t.repaymentPlan} onClose={onClose}>
      {stacked ? null : (
        <View style={[styles.row, styles.head]}>
          <AppText variant="label" style={styles.month}>
            {t.paymentColumn}
          </AppText>
          {headings.map((heading) => (
            <AppText key={heading} variant="label" style={styles.cell}>
              {heading}
            </AppText>
          ))}
        </View>
      )}
      <FlatList
        data={rows}
        keyExtractor={({ month }) => String(month)}
        contentContainerStyle={{ paddingBottom: insets.bottom + spacing.lg }}
        renderItem={({ item }) => {
          const values = [item.interest, item.principal, item.balance].map((value) =>
            formatNumber(value, t),
          );
          return (
            <View
              accessible
              accessibilityLabel={`${t.payment} ${item.month}. ${headings.map((heading, index) => `${heading} ${values[index]}`).join('. ')}`}
              style={stacked ? styles.stackedRow : styles.row}>
              <AppText variant={stacked ? 'bodyStrong' : 'caption'} style={stacked ? null : styles.month}>
                {item.month}
              </AppText>
              {values.map((value, index) => (
                <AppText
                  key={headings[index]}
                  variant="caption"
                  style={stacked ? null : styles.cell}>
                  {stacked ? `${headings[index]}: ${value}` : value}
                </AppText>
              ))}
            </View>
          );
        }}
      />
    </FullScreenModal>
  );
}

const styles = themed(() => StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.goldOlive,
  },
  stackedRow: {
    padding: spacing.lg,
    gap: spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.goldOlive,
  },
  head: { backgroundColor: colors.bgLight },
  month: { width: 44 },
  cell: { flex: 1, textAlign: 'right' },
}));
