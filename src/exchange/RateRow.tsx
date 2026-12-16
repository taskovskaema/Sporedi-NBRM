import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { formatNumber } from '@/format/format';
import { useTexts } from '@/i18n/language';
import { colors, spacing, useLargeText } from '@/theme';

import type { ExchangeRate } from './types';

const RATE_DECIMALS = 4;

export function RateRow({ rate }: { rate: ExchangeRate }) {
  const t = useTexts();
  const { code, name, country, units, middleRate } = rate;
  const largeText = useLargeText();
  return (
    <View accessible style={styles.row}>
      <AppText variant="bodyStrong" color="navy" style={styles.code}>
        {code}
      </AppText>
      <View style={styles.names}>
        <AppText variant="label">{name ?? code}</AppText>
        {country ? (
          <AppText variant="caption" muted>
            {country}
          </AppText>
        ) : null}
      </View>
      <View style={[styles.value, largeText && styles.wideValue]}>
        <AppText variant="bodyStrong">{formatNumber(middleRate, t, RATE_DECIMALS)} {t.denar}</AppText>
        <AppText variant="caption" muted>
          {t.perUnits(units, code)}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.goldOlive,
  },
  code: { minWidth: 44 },
  names: { flexGrow: 1, flexShrink: 1 },
  value: { alignItems: 'flex-end' },
  wideValue: { flexBasis: '100%' },
});
