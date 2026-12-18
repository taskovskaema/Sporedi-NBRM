import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { formatNumber } from '@/format/format';
import { useTexts } from '@/i18n/language';
import { colors, themed, spacing, useLargeText } from '@/theme';

import { CurrencyFlag } from './CurrencyFlag';
import type { ExchangeRate } from './types';

const RATE_DECIMALS = 4;

type RateRowProps = { rate: ExchangeRate; listDate: string };

export function RateRow({ rate, listDate }: RateRowProps) {
  const t = useTexts();
  const { code, name, country, units, middleRate } = rate;
  const largeText = useLargeText();
  return (
    <View accessible style={styles.row}>
      <View style={styles.currency}>
        <CurrencyFlag code={code} />
        <AppText variant="bodyStrong" color="navy" style={styles.code}>
          {code}
        </AppText>
      </View>
      <View style={styles.names}>
        <AppText variant="label">{name ?? code}</AppText>
        {country ? (
          <AppText variant="caption" muted>
            {country}
          </AppText>
        ) : null}
      </View>
      <View style={[styles.value, largeText && styles.wideValue]}>
        <AppText variant="bodyStrong">
          {formatNumber(middleRate, t, RATE_DECIMALS)} {t.denar}
        </AppText>
        <AppText variant="caption" muted>
          {units === 1 ? listDate : `${t.perUnits(units, code)} · ${listDate}`}
        </AppText>
      </View>
    </View>
  );
}

export function RateTableHeader() {
  const t = useTexts();
  return (
    <View style={[styles.row, styles.header]} importantForAccessibility="no-hide-descendants">
      <AppText variant="caption" muted style={styles.headerCurrency}>
        {t.currency}
      </AppText>
      <AppText variant="caption" muted>
        {t.middleRateColumn}
      </AppText>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.goldOlive,
  },
  header: { paddingVertical: spacing.sm, borderBottomColor: colors.gold },
  headerCurrency: { flex: 1 },
  currency: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  code: { minWidth: 40 },
  names: { flexGrow: 1, flexShrink: 1, flexBasis: 0 },
  value: { alignItems: 'flex-end' },
  wideValue: { flexBasis: '100%' },
}));
