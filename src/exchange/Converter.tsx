import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { formatNumber } from '@/format/format';
import { parseAmount } from '@/format/parseInput';
import { useTexts, type Texts } from '@/i18n/language';
import { colors, themed, spacing } from '@/theme';

import { convert, DENAR, denarRate } from './convert';
import { CurrencyInput } from './CurrencyInput';
import { CurrencySheet } from './CurrencySheet';
import type { ExchangeRate } from './types';

const DEFAULT_FOREIGN = 'EUR';
const SMALLEST_TWO_DECIMAL = 0.01;
const RATE_DECIMALS = 4;
const SMALL_RATE_DECIMALS = 6;
const SWAP_SIZE = 44;

type Side = 'from' | 'to';

const formatAmount = (value: number, t: Texts) =>
  formatNumber(value, t, value < SMALLEST_TWO_DECIMAL ? SMALL_RATE_DECIMALS : 2);

const formatUnitRate = (value: number, t: Texts) =>
  value < SMALLEST_TWO_DECIMAL
    ? formatNumber(value, t, SMALL_RATE_DECIMALS).replace(/(,\d{${RATE_DECIMALS}}\d*?)0+$/, '$1')
    : formatNumber(value, t, RATE_DECIMALS);

export function Converter({ rates }: { rates: readonly ExchangeRate[] }) {
  const t = useTexts();
  const [entry, setEntry] = useState<{ side: Side; text: string }>({ side: 'from', text: '1' });
  const [codes, setCodes] = useState<Record<Side, string>>({ from: DEFAULT_FOREIGN, to: DENAR });
  const [openPicker, setOpenPicker] = useState<Side | null>(null);

  const denar = denarRate(t);
  const currencies = [denar, ...rates];
  const findCurrency = (code: string) => currencies.find((currency) => currency.code === code);
  const currencyOf = (side: Side) =>
    findCurrency(codes[side]) ??
    (side === 'from' ? (findCurrency(DEFAULT_FOREIGN) ?? rates[0] ?? denar) : denar);
  const sides: Record<Side, ExchangeRate> = { from: currencyOf('from'), to: currencyOf('to') };

  const other: Side = entry.side === 'from' ? 'to' : 'from';
  const amount = parseAmount(entry.text);
  const converted = amount === null ? null : convert(amount, sides[entry.side], sides[other]);
  const textOf = (side: Side) =>
    side === entry.side ? entry.text : converted === null ? '' : formatAmount(converted, t);

  const noteOf = (side: Side) => {
    const opposite = sides[side === 'from' ? 'to' : 'from'];
    if (side === entry.side && entry.text.trim() !== '' && amount === null) {
      return t.enterAmount;
    }
    return `1 ${sides[side].code} = ${formatUnitRate(convert(1, sides[side], opposite), t)} ${opposite.code}`;
  };

  const swap = () => {
    setCodes({ from: codes.to, to: codes.from });
    setEntry({ side: other, text: entry.text });
  };

  const input = (side: Side) => (
    <CurrencyInput
      code={sides[side].code}
      value={textOf(side)}
      onChange={(text) => setEntry({ side, text })}
      onChooseCurrency={() => setOpenPicker(side)}
      currencyLabel={
        side === 'from'
          ? t.fromCurrency(sides.from.code, sides.from.name ?? '')
          : t.toCurrency(sides.to.code, sides.to.name ?? '')
      }
      amountLabel={t.amountIn(sides[side].code)}
      note={noteOf(side)}
    />
  );

  return (
    <View style={styles.container}>
      <AppText variant="heading" accessibilityRole="header">
        {t.converter}
      </AppText>
      {input('from')}
      <View style={styles.swapRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.swapCurrencies}
          onPress={swap}
          style={({ pressed }) => [styles.swap, pressed && styles.pressed]}>
          <AppIcon name="swap" size={22} color={colors.white} />
        </Pressable>
      </View>
      {input('to')}
      <AppText variant="caption">{t.middleRateNotice}</AppText>
      <CurrencySheet
        visible={openPicker !== null}
        currencies={currencies}
        selected={openPicker === null ? '' : codes[openPicker]}
        onSelect={(code) => {
          if (openPicker !== null) {
            setCodes({ ...codes, [openPicker]: code });
          }
        }}
        onClose={() => setOpenPicker(null)}
      />
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  container: { gap: spacing.sm },
  swapRow: { alignItems: 'center' },
  swap: {
    width: SWAP_SIZE,
    height: SWAP_SIZE,
    borderRadius: SWAP_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  pressed: { opacity: 0.7 },
}));
