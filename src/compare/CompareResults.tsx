import { Pressable, StyleSheet, Switch, View } from 'react-native';

import type { Offer } from '@/api/types';
import { AppText } from '@/components/AppText';
import { Term } from '@/glossary/Term';
import { breakAfterHyphens } from '@/format/format';
import { useTexts } from '@/i18n/language';
import { colors, fonts, themed, radius, spacing } from '@/theme';

import { differs, type CompareRow } from './compareRows';

type HeadlineProps = {
  row: CompareRow;
  offers: readonly Offer[];
  names: readonly string[];
  onOpen: (offer: Offer) => void;
};

export function CompareHeadline({ row, offers, names, onOpen }: HeadlineProps) {
  const t = useTexts();
  return (
    <View style={styles.headline}>
      <Term variant="label" style={styles.centered}>
        {row.label}
      </Term>
      <View style={styles.columns}>
        {offers.map((offer, index) => (
          <Pressable
            key={offer.id}
            accessibilityRole="button"
            accessibilityLabel={`${names[index] ?? ''}: ${row.cells[index]?.text ?? t.noData}. ${t.openBankDetails(offer.bankName ?? t.noData)}`}
            onPress={() => onOpen(offer)}
            style={styles.headlineColumn}>
            <AppText variant="caption" color="link" style={styles.centered}>
              {names[index]}
            </AppText>
            <AppText variant="title" color="navy" style={styles.centered}>
              {row.cells[index]?.text ?? t.noData}
            </AppText>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

type DifferencesSwitchProps = { value: boolean; onChange: (value: boolean) => void };

export function DifferencesSwitch({ value, onChange }: DifferencesSwitchProps) {
  const t = useTexts();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={t.onlyDifferences}
      onPress={() => onChange(!value)}
      style={styles.switchRow}>
      <AppText variant="label" style={styles.grow}>
        {t.onlyDifferences}
      </AppText>
      <Switch
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        value={value}
        onValueChange={onChange}
        trackColor={{ true: colors.navy, false: colors.border }}
        thumbColor={colors.white}
      />
    </Pressable>
  );
}

type CompareRowListProps = {
  rows: readonly CompareRow[];
  names: readonly string[];
  onlyDifferences: boolean;
};

export function CompareRowList({ rows, names, onlyDifferences }: CompareRowListProps) {
  const t = useTexts();
  const shown = onlyDifferences ? rows.filter(differs) : rows;
  if (shown.length === 0) {
    return (
      <AppText variant="caption" muted style={styles.centered}>
        {t.noDifferences}
      </AppText>
    );
  }
  return (
    <View>
      {shown.map((row) => (
        <View key={row.label} style={styles.row}>
          <Term variant="label" color="navy" style={[styles.centered, styles.rowHeading]}>
            {row.label}
          </Term>
          <View
            accessible
            accessibilityLabel={`${row.label}. ${row.cells.map(({ text }, index) => `${names[index] ?? ''}: ${text}`).join('. ')}`}
            style={styles.cellColumns}>
            {row.cells.map(({ text, isLowest }, index) => (
              <AppText
                key={`${names[index] ?? ''}-${index}`}
                variant={isLowest ? 'cellStrong' : 'cell'}
                style={[styles.column, styles.centered, index > 0 && styles.divided]}>
                {breakAfterHyphens(text)}
              </AppText>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  headline: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.gold,
    backgroundColor: colors.surface,
  },
  columns: { flexDirection: 'row', gap: spacing.md },
  column: { flex: 1, gap: 2 },
  headlineColumn: { flex: 1, gap: 2, justifyContent: 'space-between' },
  centered: { textAlign: 'center' },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 48 },
  grow: { flex: 1 },
  row: {
    gap: spacing.xs,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.goldOlive,
  },
  rowHeading: { fontFamily: fonts.semiBold },
  cellColumns: { flexDirection: 'row', gap: spacing.sm },
  divided: {
    paddingLeft: spacing.sm,
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderLeftColor: colors.goldOlive,
  },
}));
