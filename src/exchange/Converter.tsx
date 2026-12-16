import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { NumberField } from '@/components/NumberField';
import { formatNumber } from '@/format/format';
import { parseAmount } from '@/format/parseInput';
import { colors, radius, spacing } from '@/theme';

import { convert, DENAR, denarRate } from './convert';
import { CurrencySheet } from './CurrencySheet';
import type { ExchangeRate } from './types';

const DEFAULT_FOREIGN = 'EUR';
const SMALLEST_TWO_DECIMAL = 0.01;

const formatResult = (value: number) => formatNumber(value, value < SMALLEST_TWO_DECIMAL ? 6 : 2);

export function Converter({ rates }: { rates: readonly ExchangeRate[] }) {
  const [amountText, setAmountText] = useState('1');
  const [fromCode, setFromCode] = useState(DEFAULT_FOREIGN);
  const [toCode, setToCode] = useState(DENAR);
  const [openPicker, setOpenPicker] = useState<'from' | 'to' | null>(null);

  const currencies = [denarRate, ...rates];
  const from = currencies.find(({ code }) => code === fromCode) ?? denarRate;
  const to = currencies.find(({ code }) => code === toCode) ?? denarRate;
  const amount = parseAmount(amountText);

  const swap = () => {
    setFromCode(to.code);
    setToCode(from.code);
  };

  return (
    <View style={styles.container}>
      <AppText variant="heading" accessibilityRole="header">
        Конвертор
      </AppText>
      <NumberField
        label="Износ"
        value={amountText}
        onChange={setAmountText}
        isValid={amount !== null}
        errorMessage="Внесете износ поголем од нула"
        suffix={from.code}
      />
      <View style={styles.currencies}>
        <View style={styles.currency}>
          <Button
            title={`Од: ${from.code}`}
            variant="secondary"
            accessibilityLabel={`Од валута: ${from.code}, ${from.name ?? ''}`}
            onPress={() => setOpenPicker('from')}
          />
        </View>
        <Button
          title=""
          icon="compare"
          variant="secondary"
          accessibilityLabel="Замени ги валутите"
          onPress={swap}
        />
        <View style={styles.currency}>
          <Button
            title={`Во: ${to.code}`}
            variant="secondary"
            accessibilityLabel={`Во валута: ${to.code}, ${to.name ?? ''}`}
            onPress={() => setOpenPicker('to')}
          />
        </View>
      </View>
      {amount !== null ? (
        <View style={styles.result} accessibilityLiveRegion="polite">
          <AppText variant="label" color="white">
            {formatNumber(amount)} {from.code} =
          </AppText>
          <AppText variant="title" color="gold">
            {formatResult(convert(amount, from, to))} {to.code}
          </AppText>
        </View>
      ) : null}
      <AppText variant="caption">
        Среден курс на Народната банка – банките применуваат свои курсеви.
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
