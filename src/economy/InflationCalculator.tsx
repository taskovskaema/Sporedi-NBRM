import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { formatMoney } from '@/format/format';
import { percent } from './economyFormat';
import { useTexts } from '@/i18n/language';
import { colors, fonts, themed, minTouchSize, radius, spacing } from '@/theme';

import { calculatePrices, effectiveYears, MAX_PRICE_AMOUNT, type EconomySnapshot, type InflationInput } from './economyData';

const STEP = 100;
const DENAR = 'МКД';

export type { InflationInput } from './economyData';


type InflationCalculatorProps = {
  snapshot: Pick<EconomySnapshot, 'annual' | 'projections'>;
  input: InflationInput;
  onChange: (input: InflationInput) => void;
};

type YearPickerProps = { label: string; value: number; years: readonly number[]; onChange: (year: number) => void };

function YearPicker({ label, value, years, onChange }: YearPickerProps) {
  const t = useTexts();
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.yearCell}>
      <AppText variant="label" muted>
        {label}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={t.chooseYear(label, value)}
        onPress={() => setOpen(!open)}
        style={styles.yearControl}>
        <AppText variant="bodyStrong" color="navy">
          {String(value)}
        </AppText>
        <AppIcon name={open ? 'chevronUp' : 'chevronDown'} size={18} color={colors.navy} />
      </Pressable>
      {open ? (
        <View style={styles.yearChoices}>
          {years.map((year) => (
            <Pressable
              key={year}
              accessibilityRole="button"
              accessibilityState={{ selected: year === value }}
              onPress={() => {
                onChange(year);
                setOpen(false);
              }}
              style={[styles.yearChoice, year === value && styles.yearSelected]}>
              <AppText variant="bodyStrong" color="navy">
                {String(year)}
              </AppText>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

export function InflationCalculator({ snapshot, input, onChange }: InflationCalculatorProps) {
  const t = useTexts();
  const years = effectiveYears(snapshot).map(({ year }) => year);
  const first = years[0] ?? input.from;
  const last = years[years.length - 1] ?? input.to;
  const from = years.includes(input.from) && input.from < last ? input.from : Math.max(first, last - 1);
  const to = years.includes(input.to) && input.to > from ? input.to : last;
  const amount = input.amount.trim() === '' ? Number.NaN : Number(input.amount);
  const rows = calculatePrices(snapshot, amount, from, to);
  const stepLabel = formatMoney(STEP, DENAR, t, 0);
  const setAmount = (value: number) =>
    onChange({ ...input, amount: String(Math.max(0, Math.min(MAX_PRICE_AMOUNT, value))) });

  return (
    <View style={styles.body}>
      <AppText variant="bodyStrong" color="navyDeep">
        {t.sameProductCost}
      </AppText>
      <AppText variant="label" muted>
        {t.amountInDenars}
      </AppText>
      <View style={styles.amountRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.decreaseAmount(stepLabel)}
          onPress={() => setAmount((Number(input.amount) || 0) - STEP)}
          style={styles.step}>
          <AppText variant="title" color="white">
            −
          </AppText>
        </Pressable>
        <TextInput
          accessibilityLabel={t.amountInDenars}
          style={styles.amountInput}
          inputMode="numeric"
          value={input.amount}
          maxLength={10}
          onChangeText={(text) => {
            const digits = text.replace(/\D/g, '');
            if (digits === '' || Number(digits) <= MAX_PRICE_AMOUNT) {
              onChange({ ...input, amount: digits });
            }
          }}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.increaseAmount(stepLabel)}
          onPress={() => setAmount((Number(input.amount) || 0) + STEP)}
          style={styles.step}>
          <AppText variant="title" color="white">
            +
          </AppText>
        </Pressable>
      </View>
      <View style={styles.years}>
        <YearPicker
          label={t.fromYear}
          value={from}
          years={years.filter((year) => year < last)}
          onChange={(year) => onChange({ ...input, from: year, to: to <= year ? (years.find((item) => item > year) ?? last) : to })}
        />
        <YearPicker
          label={t.toYear}
          value={to}
          years={years.filter((year) => year > from)}
          onChange={(year) => onChange({ ...input, to: year })}
        />
      </View>
      <View style={styles.results}>
        <AppText variant="bodyStrong" color="navyDeep">
          {t.priceChange}
        </AppText>
        {rows ? (
          rows.map((row) => (
            <View key={row.year} style={styles.resultRow} accessible>
              <View style={styles.resultLabel}>
                <AppText variant="bodyStrong" color="navy">
                  {String(row.year)}
                </AppText>
                <AppText variant="caption" muted>
                  {row.kind === 'base'
                    ? t.baseAmount
                    : `${row.kind === 'forecast' ? t.projectionValue : t.actualRate} · ${t.inflationOfYear(percent(row.rate ?? 0, t, 1))}`}
                </AppText>
              </View>
              <View style={styles.resultValue}>
                <AppText variant="heading" color="navyDeep" style={styles.bold}>
                  {formatMoney(row.amount, DENAR, t, 0)}
                </AppText>
                {row.kind === 'base' ? null : (
                  <AppText variant="caption" muted>
                    {(row.change < 0 ? t.lessBy : t.moreBy)(formatMoney(Math.abs(row.change), DENAR, t, 0))}
                  </AppText>
                )}
              </View>
            </View>
          ))
        ) : (
          <AppText muted>{input.amount === '' ? t.enterAmountPlain : t.notEnoughYears}</AppText>
        )}
      </View>
      <AppText variant="caption" muted>
        {t.inflationCalcNote}
      </AppText>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  body: { gap: spacing.md, padding: spacing.lg, borderTopWidth: 1, borderTopColor: colors.border },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgLight,
  },
  step: {
    width: minTouchSize,
    height: minTouchSize,
    borderRadius: radius.sm,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amountInput: {
    flex: 1,
    minWidth: 0,
    paddingVertical: spacing.sm,
    color: colors.navyDeep,
    fontFamily: fonts.bold,
    fontSize: 24,
    textAlign: 'center',
  },
  years: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, alignItems: 'flex-start' },
  yearCell: { flexGrow: 1, flexBasis: 130, gap: spacing.xs },
  yearControl: {
    minHeight: minTouchSize,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.navy,
  },
  yearChoices: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm },
  yearChoice: { minHeight: minTouchSize, justifyContent: 'center', paddingHorizontal: spacing.md },
  yearSelected: { backgroundColor: colors.bgLight },
  results: { gap: spacing.xs, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  resultLabel: { flex: 1 },
  resultValue: { alignItems: 'flex-end', flexShrink: 1 },
  bold: { fontFamily: fonts.bold },
}));
