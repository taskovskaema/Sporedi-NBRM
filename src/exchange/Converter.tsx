import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { NumberField } from '@/components/NumberField';
import { formatNumber } from '@/format/format';
import { parseAmount } from '@/format/parseInput';
import { useTexts, type Texts } from '@/i18n/language';
import { colors, radius, spacing } from '@/theme';

import { convert, DENAR, denarRate } from './convert';
import { CurrencySheet } from './CurrencySheet';
import type { ExchangeRate } from './types';

const DEFAULT_FOREIGN = 'EUR';
const SMALLEST_TWO_DECIMAL = 0.01;

const formatResult = (value: number, t: Texts) =>
  formatNumber(value, t, value < SMALLEST_TWO_DECIMAL ? 6 : 2);

export function Converter({ rates }: { rates: readonly ExchangeRate[] }) {
  const t = useTexts();
  const [amountText, setAmountText] = useState('1');
  const [fromCode, setFromCode] = useState(DEFAULT_FOREIGN);
  const [toCode, setToCode] = useState(DENAR);
  const [openPicker, setOpenPicker] = useState<'from' | 'to' | null>(null);

  const denar = denarRate(t);
  const currencies = [denar, ...rates];
  const from = currencies.find(({ code }) => code === fromCode) ?? denar;
  const to = currencies.find(({ code }) => code === toCode) ?? denar;
  const amount = parseAmount(amountText);

  const swap = () => {
    setFromCode(to.code);
    setToCode(from.code);
  };

  return (
    <View style={styles.container}>
      <AppText variant="heading" accessibilityRole="header">
        {t.converter}
      </AppText>
      <NumberField
        label={t.amount}
        value={amountText}
        onChange={setAmountText}
        isValid={amount !== null}
        errorMessage={t.enterAmount}
        suffix={from.code}
      />
      <View style={styles.currencies}>
        <View style={styles.currency}>
          <Button
            title={t.from(from.code)}
            variant="secondary"
            accessibilityLabel={t.fromCurrency(from.code, from.name ?? '')}
            onPress={() => setOpenPicker('from')}
          />
        </View>
        <Button
          title=""
          icon="compare"
          variant="secondary"
          accessibilityLabel={t.swapCurrencies}
          onPress={swap}
        />
        <View style={styles.currency}>
          <Button
            title={t.to(to.code)}
            variant="secondary"
            accessibilityLabel={t.toCurrency(to.code, to.name ?? '')}
            onPress={() => setOpenPicker('to')}
          />
        </View>
      </View>
      {amount !== null ? (
        <View style={styles.result} accessibilityLiveRegion="polite">
          <AppText variant="label" color="white">
            {formatNumber(amount, t)} {from.code} =
          </AppText>
          <AppText variant="title" color="gold">
            {formatResult(convert(amount, from, to), t)} {to.code}
          </AppText>
        </View>
      ) : null}
      <AppText variant="caption">
        {t.middleRateNotice}
      </AppText>
      <CurrencySheet
        visible={openPicker !== null}
        currencies={currencies}
        selected={openPicker === 'to' ? to.code : from.code}
        onSelect={openPicker === 'to' ? setToCode : setFromCode}
        onClose={() => setOpenPicker(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  currencies: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  currency: { flexGrow: 1 },
  result: {
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.navyDeep,
  },
});
