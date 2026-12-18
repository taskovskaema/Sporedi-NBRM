import { StyleSheet, View } from 'react-native';

import type { Loan } from '@/api/types';
import { AppText } from '@/components/AppText';
import { formatMonths, formatRate } from '@/format/format';
import { useTexts } from '@/i18n/language';
import { colors, themed, radius, spacing, useLargeText } from '@/theme';

import { findRatePeriods } from './ratePeriods';

const MIN_SHARE = 0.34;

export function RatePeriodsBar({ loan }: { loan: Loan }) {
  const t = useTexts();
  const stacked = useLargeText();
  const periods = findRatePeriods(loan);

  if (periods.kind !== 'single') {
    return (
      <View style={styles.section}>
        <AppText>{t.rateTypeIs(loan.rateType ?? t.noData)}</AppText>
        {periods.kind === 'several' ? (
          <AppText variant="caption" muted>
            {t.severalFixedPeriods}
          </AppText>
        ) : null}
      </View>
    );
  }

  const share = Math.min(
    Math.max(periods.fixedMonths / (loan.maxTermMonths ?? periods.fixedMonths), MIN_SHARE),
    1 - MIN_SHARE,
  );
  return (
    <View style={styles.section}>
      <View style={stacked ? styles.stackedBar : styles.bar}>
        <View style={[styles.segment, styles.fixed, stacked ? null : { flex: share }]}>
          <AppText variant="caption" color="white" style={styles.centered}>
            {t.firstPeriod(formatMonths(periods.fixedMonths, t))}
          </AppText>
          <AppText variant="bodyStrong" color="white">
            {periods.fixedRate === null ? t.fixedRate : formatRate(periods.fixedRate, t)}
          </AppText>
        </View>
        <View style={[styles.segment, styles.later, stacked ? null : { flex: 1 - share }]}>
          <AppText variant="caption" style={styles.centered}>{t.afterwards}</AppText>
          <AppText variant="bodyStrong" style={styles.centered}>
            {periods.laterRate === 'fixed' ? t.otherFixedRate : t.variableRate}
          </AppText>
        </View>
      </View>
      <AppText variant="caption" muted>
        {t.maxTermWithSource(formatMonths(loan.maxTermMonths, t))}
      </AppText>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  section: { gap: spacing.sm },
  bar: { flexDirection: 'row', gap: spacing.xs },
  stackedBar: { gap: spacing.xs },
  segment: { padding: spacing.md, borderRadius: radius.sm, alignItems: 'center' },
  centered: { textAlign: 'center' },
  fixed: { backgroundColor: colors.primary },
  later: { borderWidth: 1, borderColor: colors.gold, backgroundColor: colors.surface },
}));
