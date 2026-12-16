import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import type { Offer } from '@/api/types';
import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { Term } from '@/glossary/Term';
import { useTexts } from '@/i18n/language';
import { colors, minTouchSize, radius, spacing } from '@/theme';

import type { CompareRow } from './compareRows';

const MIN_COLUMN_WIDTH = 116;

type CompareTableProps = {
  offers: readonly Offer[];
  rows: readonly CompareRow[];
  shortName: (bankName: string | null) => string | null;
  onOpen: (offer: Offer) => void;
  onRemove: (offer: Offer) => void;
};

export function CompareTable(props: CompareTableProps) {
  const t = useTexts();
  const { offers, rows, shortName, onOpen, onRemove } = props;
  const { width, fontScale } = useWindowDimensions();
  const available = (width - 2 * spacing.lg) / offers.length;
  const columnWidth = Math.max(available, MIN_COLUMN_WIDTH * Math.max(fontScale, 1));
  const names = offers.map(({ bankName }) => shortName(bankName) ?? t.noData);

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={columnWidth > available}>
      <View>
        <View style={styles.header}>
          {offers.map((offer, index) => (
            <View key={offer.id} style={[styles.headerCell, { width: columnWidth }]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t.openBankDetails(offer.bankName ?? t.noData)}
                onPress={() => onOpen(offer)}
                style={styles.bank}>
                <AppText variant="bodyStrong" color="white">
                  {names[index]}
                </AppText>
                <AppText variant="caption" color="white">
                  {offer.bankName ?? t.noData}
                </AppText>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t.removeOffer(index + 1, names[index] ?? '')}
                onPress={() => onRemove(offer)}
                style={styles.remove}>
                <AppIcon name="close" size={18} color={colors.gold} />
              </Pressable>
            </View>
          ))}
        </View>
        {rows.map(({ label, cells }) => (
          <View key={label} style={styles.row}>
            <Term variant="caption" muted style={styles.label}>
              {label}
            </Term>
            <View
              accessible
              accessibilityLabel={`${label}. ${cells.map(({ text }, index) => `${names[index]}: ${text}`).join('. ')}`}
              style={styles.cells}>
              {cells.map(({ text, isLowest }, index) => (
                <AppText
                  key={offers[index]?.id}
                  variant={isLowest ? 'cellStrong' : 'cell'}
                  style={[styles.cell, { width: columnWidth }]}>
                  {text}
                </AppText>
              ))}
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    borderRadius: radius.md,
    backgroundColor: colors.navyDeep,
  },
  headerCell: { justifyContent: 'space-between' },
  bank: { gap: spacing.xs, padding: spacing.sm, paddingBottom: 0 },
  remove: {
    width: minTouchSize,
    height: minTouchSize,
    paddingLeft: spacing.sm,
    justifyContent: 'center',
  },
  row: {
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.goldOlive,
  },
  label: { paddingHorizontal: spacing.sm },
  cells: { flexDirection: 'row' },
  cell: { paddingHorizontal: spacing.sm },
});
