import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import {
  currentProjections,
  monthDistance,
  quarterOf,
  SNAPSHOT,
  defaultInflationInput,
} from '@/economy/economyData';
import { monthLabel, percent } from '@/economy/economyFormat';
import { InflationCalculator, type InflationInput } from '@/economy/InflationCalculator';
import { LineChart, type ChartPoint } from '@/economy/LineChart';
import { Segmented } from '@/components/Segmented';
import { HERO_TOP_COLOR } from '@/home/heroLayout';
import { useEconomyRates } from '@/economy/useEconomyRates';
import { formatDateTime, formatNumber } from '@/format/format';
import { useTexts, type Texts } from '@/i18n/language';
import { colors, fonts, themed, minTouchSize, radius, spacing } from '@/theme';

type Tab = 'inflation' | 'rates';
type Period = 'quarters' | 'years' | 'forecast';
type RateMode = 'new' | 'total';
type RateSpan = '12' | '60';

const ANNUAL_YEARS = 5;

function signed(value: number, t: Texts, digits: number): string {
  const text = formatNumber(Math.abs(value), t, digits);
  return value > 0 ? `+${text}` : value < 0 ? `−${text}` : text;
}

export default function EconomicIndicatorsScreen() {
  const t = useTexts();
  const economyRates = useEconomyRates();
  const [tab, setTab] = useState<Tab>('inflation');
  const [period, setPeriod] = useState<Period>('quarters');
  const [rateMode, setRateMode] = useState<RateMode>('new');
  const [rateSpan, setRateSpan] = useState<RateSpan>('12');
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [tableOpen, setTableOpen] = useState(false);
  const [calculator, setCalculator] = useState<InflationInput>(() => defaultInflationInput(SNAPSHOT));

  const quarterly = [...SNAPSHOT.quarterly].sort((first, second) => first.month.localeCompare(second.month));
  const annual = [...SNAPSHOT.annual].sort((first, second) => first.year - second.year);
  const projections = currentProjections(SNAPSHOT);
  const rates = [...economyRates.rates].sort((first, second) => first.month.localeCompare(second.month));
  const visibleRates = rates.slice(-Number(rateSpan));
  const latest = quarterly[quarterly.length - 1];
  const prior = quarterly[quarterly.length - 2];
  const delta = latest && prior && monthDistance(prior.month, latest.month) === 3 ? latest.rate - prior.rate : null;
  const latestRate = rates[rates.length - 1];
  const priorRate = rates[rates.length - 2];
  const loanOf = (point: { newLoan: number; totalLoan: number }) => (rateMode === 'new' ? point.newLoan : point.totalLoan);
  const depositOf = (point: { newDeposit: number; totalDeposit: number }) =>
    rateMode === 'new' ? point.newDeposit : point.totalDeposit;

  const quarterPoints: ChartPoint[] = quarterly.map(({ month, rate }) => ({
    label: t.quarterLabel(quarterOf(month), month.slice(0, 4)),
    short: t.quarterShort(quarterOf(month)),
    value: rate,
  }));
  const yearPoints = (period === 'years' ? annual.slice(-ANNUAL_YEARS) : [...annual.slice(-1), ...projections]).map(
    ({ year, rate, kind }) => ({ label: t.yearLabel(year), short: String(year), value: rate, forecast: kind === 'forecast' }),
  );
  const ratePoints: ChartPoint[] = visibleRates.map((point) => ({
    label: monthLabel(point.month, t),
    short: rateSpan === '60' ? point.month.slice(0, 4) : monthLabel(point.month, t, true),
    value: loanOf(point),
    second: depositOf(point),
  }));
  const ratesAsOf = latestRate ? monthLabel(latestRate.month, t) : t.noData;
  const ratesNote =
    economyRates.source === 'live' ? t.ratesLiveNote(formatDateTime(economyRates.updatedAt)) : t.ratesSnapshotNote;

  return (
    <View style={styles.fill}>
      <View style={styles.hero}>
        <Segmented<Tab>
          onDark
          value={tab}
          onChange={setTab}
          items={[
            { key: 'inflation', label: t.inflationTab },
            { key: 'rates', label: t.interestRatesTab },
          ]}
        />
        {tab === 'inflation' ? (
          <View style={styles.heroBody}>
            <AppText variant="label" style={styles.heroLabel}>
              {t.annualInflation}
            </AppText>
            <View style={styles.heroRow}>
              <AppText style={styles.heroNumber}>{latest ? percent(latest.rate, t, 1) : t.noData}</AppText>
              {delta === null || !prior ? null : (
                <AppText variant="caption" style={[styles.heroLabel, styles.heroDelta]}>
                  {t.previousValue(percent(prior.rate, t, 1), signed(delta, t, 1))}
                </AppText>
              )}
            </View>
            <AppText variant="label" style={styles.heroLabel}>
              {latest ? t.quarterLabel(quarterOf(latest.month), latest.month.slice(0, 4)) : t.noData}
            </AppText>
          </View>
        ) : (
          <View style={styles.heroBody}>
            <AppText variant="label" style={styles.heroLabel}>
              {`${rateMode === 'new' ? t.newLoansDeposits : t.totalLoansDeposits} · ${ratesAsOf}`}
            </AppText>
            <View style={styles.heroRates}>
              <View style={styles.heroRateCell}>
                <AppText variant="label" style={styles.heroLabel}>
                  {t.loans}
                </AppText>
                <AppText style={styles.heroRateNumber}>{latestRate ? percent(loanOf(latestRate), t) : t.noData}</AppText>
                {latestRate && priorRate ? (
                  <AppText variant="caption" style={styles.heroLabel}>
                    {t.previousValue(percent(loanOf(priorRate), t), signed(loanOf(latestRate) - loanOf(priorRate), t, 2))}
                  </AppText>
                ) : null}
              </View>
              <View style={[styles.heroRateCell, styles.heroDivider]}>
                <AppText variant="label" style={styles.heroLabel}>
                  {t.deposits}
                </AppText>
                <AppText style={styles.heroRateNumber}>{latestRate ? percent(depositOf(latestRate), t) : t.noData}</AppText>
                {latestRate && priorRate ? (
                  <AppText variant="caption" style={styles.heroLabel}>
                    {t.previousValue(
                      percent(depositOf(priorRate), t),
                      signed(depositOf(latestRate) - depositOf(priorRate), t, 2),
                    )}
                  </AppText>
                ) : null}
              </View>
            </View>
          </View>
        )}
      </View>

      <Screen contentContainerStyle={styles.content}>
        {tab === 'inflation' ? (
          <>
            <View style={styles.card}>
              <AppText variant="heading" color="navyDeep" accessibilityRole="header">
                {t.inflationTrend}
              </AppText>
              <Segmented<Period>
                value={period}
                onChange={setPeriod}
                items={[
                  { key: 'quarters', label: t.fourQuarters },
                  { key: 'years', label: t.fiveYears },
                  { key: 'forecast', label: t.projectionsPeriod },
                ]}
              />
              <LineChart
                key={period}
                points={period === 'quarters' ? quarterPoints : yearPoints}
                variant={period === 'forecast' ? 'forecast' : 'area'}
                caption={period === 'quarters' ? t.endOfQuarterRate : t.annualAverage}
                legend={period === 'forecast' ? [t.actualValue, t.projectionsPeriod] : undefined}
                digits={1}
              />
              {period === 'forecast' ? (
                <AppText variant="caption" muted>
                  {t.projectionsNote}
                </AppText>
              ) : null}
              <AppText variant="caption" muted>
                {t.inflationLowerNote}
              </AppText>
            </View>

            {projections.length > 0 ? (
              <View style={styles.forecastCard}>
                <AppText variant="heading" color="navyDeep" accessibilityRole="header">
                  {t.projectionsTitle}
                </AppText>
                <View style={styles.forecastGrid}>
                  {projections.map(({ year, rate }, position) => (
                    <View key={year} style={[styles.forecastCell, position % 2 === 1 && styles.forecastDivider]}>
                      <AppText variant="caption" muted>
                        {`${year} · ${t.projectionValue}`}
                      </AppText>
                      <AppText style={styles.forecastNumber}>{percent(rate, t, 1)}</AppText>
                    </View>
                  ))}
                </View>
                <AppText variant="caption" muted>
                  {t.projectionsNote}
                </AppText>
              </View>
            ) : null}

            <View style={styles.linkCard}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: calculatorOpen }}
                onPress={() => setCalculatorOpen(!calculatorOpen)}
                style={styles.link}>
                <View style={styles.iconBox}>
                  <AppIcon name="calculator" size={22} color={colors.navy} />
                </View>
                <View style={styles.linkText}>
                  <AppText variant="bodyStrong" color="navyDeep">
                    {t.inflationCalculator}
                  </AppText>
                  <AppText variant="caption" muted>
                    {t.inflationCalculatorHint}
                  </AppText>
                </View>
                <AppIcon name={calculatorOpen ? 'chevronUp' : 'chevronDown'} size={22} color={colors.navy} />
              </Pressable>
              {calculatorOpen ? (
                <InflationCalculator snapshot={SNAPSHOT} input={calculator} onChange={setCalculator} />
              ) : null}
            </View>

            <AppText variant="caption" muted>
              {t.inflationExplain}
            </AppText>
          </>
        ) : (
          <>
            <View style={styles.card}>
              <AppText variant="heading" color="navyDeep" accessibilityRole="header">
                {t.ratesTrend}
              </AppText>
              <Segmented<RateMode>
                value={rateMode}
                onChange={setRateMode}
                items={[
                  { key: 'new', label: t.newLoansDeposits },
                  { key: 'total', label: t.totalShort },
                ]}
              />
              <Segmented<RateSpan>
                value={rateSpan}
                onChange={setRateSpan}
                items={[
                  { key: '12', label: t.twelveMonths },
                  { key: '60', label: t.fiveYears },
                ]}
              />
              <AppText variant="caption" muted>
                {visibleRates.length > 0
                  ? `${monthLabel(visibleRates[0]?.month ?? '', t)} – ${ratesAsOf}`
                  : t.noChartData}
              </AppText>
              <LineChart
                key={`${rateMode}-${rateSpan}`}
                points={ratePoints}
                variant="pair"
                caption={t.loansAndDeposits}
                legend={[t.loans, t.deposits]}
              />
              <AppText variant="caption" muted>
                {t.ratesLowerNote}
              </AppText>
              <AppText variant="caption" muted>
                {t.weightedRatesNote}
              </AppText>
              <AppText variant="caption" muted>
                {ratesNote}
              </AppText>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: tableOpen }}
                onPress={() => setTableOpen(!tableOpen)}
                style={styles.tableToggle}>
                <AppText variant="bodyStrong" color="navyDeep">
                  {t.monthlyData}
                </AppText>
                <AppIcon name={tableOpen ? 'chevronUp' : 'chevronDown'} size={20} color={colors.navy} />
              </Pressable>
              {tableOpen ? (
                <View>
                  <View style={styles.tableRow}>
                    <AppText variant="caption" muted style={styles.tableFirst}>
                      {t.monthColumn}
                    </AppText>
                    <AppText variant="caption" muted style={styles.tableCell}>
                      {t.loans}
                    </AppText>
                    <AppText variant="caption" muted style={styles.tableCell}>
                      {t.deposits}
                    </AppText>
                  </View>
                  {[...visibleRates].reverse().map((point) => (
                    <View key={point.month} style={styles.tableRow}>
                      <AppText variant="cell" style={styles.tableFirst}>
                        {`${monthLabel(point.month, t, true)} ${point.month.slice(0, 4)}`}
                      </AppText>
                      <AppText variant="cell" style={styles.tableCell}>
                        {percent(loanOf(point), t)}
                      </AppText>
                      <AppText variant="cell" style={styles.tableCell}>
                        {percent(depositOf(point), t)}
                      </AppText>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>

            <View style={styles.card}>
              <View style={styles.baseRateRow}>
                <AppText variant="heading" color="navyDeep" accessibilityRole="header" style={styles.baseRateTitle}>
                  {t.baseRate}
                </AppText>
                <AppText style={styles.baseRateValue}>{percent(SNAPSHOT.baseRate, t)}</AppText>
              </View>
              <AppText variant="caption" muted>
                {t.baseRateNote}
              </AppText>
            </View>
          </>
        )}
      </Screen>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bgLight },
  hero: { gap: spacing.lg, padding: spacing.lg, backgroundColor: HERO_TOP_COLOR },
  heroBody: { gap: spacing.xs },
  heroLabel: { color: '#DCE5F0' },
  heroRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: spacing.sm, flexWrap: 'wrap' },
  heroNumber: { fontFamily: fonts.bold, fontSize: 40, lineHeight: 48, color: colors.gold },
  heroDelta: { flexShrink: 1, textAlign: 'right', paddingBottom: spacing.sm },
  heroRates: { flexDirection: 'row', marginTop: spacing.sm },
  heroRateCell: { flex: 1, gap: spacing.xs },
  heroDivider: { paddingLeft: spacing.lg, borderLeftWidth: 1, borderLeftColor: '#547092' },
  heroRateNumber: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 36, color: colors.gold },
  content: { gap: spacing.md, backgroundColor: colors.bgLight },
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  forecastCard: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderLeftWidth: 3,
    borderLeftColor: colors.gold,
    borderTopRightRadius: radius.md,
    borderBottomRightRadius: radius.md,
    backgroundColor: colors.cream,
  },
  forecastGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  forecastCell: { width: '50%', gap: spacing.xs, paddingHorizontal: spacing.sm, paddingVertical: spacing.sm },
  forecastDivider: { borderLeftWidth: 1, borderLeftColor: colors.creamLine },
  forecastNumber: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 30, color: colors.navyDeep },
  linkCard: {
    overflow: 'hidden',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  link: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, minHeight: 70 },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bgLight,
  },
  linkText: { flex: 1, gap: 2 },
  tableToggle: {
    minHeight: minTouchSize,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  tableRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tableFirst: { flex: 1.1 },
  tableCell: { flex: 1, textAlign: 'right' },
  baseRateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, flexWrap: 'wrap' },
  baseRateTitle: { flexShrink: 1 },
  baseRateValue: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 32, color: colors.navyDeep },
}));
