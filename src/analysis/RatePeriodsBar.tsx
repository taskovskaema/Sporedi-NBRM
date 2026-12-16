import { StyleSheet, View } from 'react-native';

import type { Loan } from '@/api/types';
import { AppText } from '@/components/AppText';
import { formatMonths, formatRate, NO_DATA } from '@/format/format';
import { colors, radius, spacing, useLargeText } from '@/theme';

import { findRatePeriods } from './ratePeriods';

const MIN_SHARE = 0.34;

export function RatePeriodsBar({ loan }: { loan: Loan }) {
  const stacked = useLargeText();
  const periods = findRatePeriods(loan);

  if (periods.kind !== 'single') {
    return (
      <View style={styles.section}>
        <AppText>Тип на каматна стапка: {loan.rateType ?? NO_DATA}</AppText>
        {periods.kind === 'several' ? (
          <AppText variant="caption" muted>
            Понудата наведува повеќе можни фиксни периоди. Тие се цитирани подолу.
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
            Првите {formatMonths(periods.fixedMonths)}
          </AppText>
          <AppText variant="bodyStrong" color="white">
            {periods.fixedRate === null ? 'Фиксна' : formatRate(periods.fixedRate)}
          </AppText>
        </View>
        <View style={[styles.segment, styles.later, stacked ? null : { flex: 1 - share }]}>
          <AppText variant="caption" style={styles.centered}>Потоа</AppText>
          <AppText variant="bodyStrong" style={styles.centered}>
            {periods.laterLabel}
          </AppText>
        </View>
      </View>
      <AppText variant="caption" muted>
        Максимален рок: {formatMonths(loan.maxTermMonths)}. Извор: цитат од „Додатни информации“.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  bar: { flexDirection: 'row', gap: spacing.xs },
  stackedBar: { gap: spacing.xs },
  segment: { padding: spacing.md, borderRadius: radius.sm, alignItems: 'center' },
  centered: { textAlign: 'center' },
  fixed: { backgroundColor: colors.navy },
  later: { borderWidth: 1, borderColor: colors.gold, backgroundColor: colors.white },
});
