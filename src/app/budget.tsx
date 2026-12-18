import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { AmountInput } from '@/budget/AmountInput';
import {
  BUDGET_CURRENCY,
  budgetCategories,
  existingLoans,
  parsePayment,
  reverseSearchLink,
  shareOf,
  summarizeBudget,
  type Budget,
} from '@/budget/budget';
import { useBudget } from '@/budget/useBudget';
import { HeaderCurve } from '@/chrome/HeaderCurve';
import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { NumberField } from '@/components/NumberField';
import { Screen } from '@/components/Screen';
import { formatMoney, formatNumber } from '@/format/format';
import { parseAmount } from '@/format/parseInput';
import { brochures } from '@/glossary/terms';
import { HERO_TOP_COLOR } from '@/home/heroLayout';
import { useTexts } from '@/i18n/language';
import { openLink } from '@/navigation/openLink';
import { colors, fonts, minTouchSize, radius, spacing, themed } from '@/theme';

const BUDGET_PAGE = 32;
const SAVINGS_COLOR = '#7FA6D6';
const TRACK_COLOR = '#3E5A82';

type BarPart = { key: string; share: number; color: string };

function Bar({ parts, track }: { parts: readonly BarPart[]; track: string }) {
  const used = Math.min(1, parts.reduce((total, { share }) => total + share, 0));
  return (
    <View style={[styles.bar, { backgroundColor: track }]} importantForAccessibility="no-hide-descendants">
      {parts.map(({ key, share, color }) =>
        share > 0 ? <View key={key} style={{ flex: Math.min(share, 1), backgroundColor: color }} /> : null,
      )}
      {used < 1 ? <View style={{ flex: 1 - used }} /> : null}
    </View>
  );
}

const isAmount = (text: string) => text.trim() === '' || parseAmount(text) !== null;

export default function BudgetScreen() {
  const t = useTexts();
  const router = useRouter();
  const { budget, update, clear } = useBudget();
  const [paymentText, setPaymentText] = useState('');
  const [loanOpen, setLoanOpen] = useState(false);

  if (budget === null) {
    return <Screen>{null}</Screen>;
  }

  const set = (change: Partial<Budget>) => update({ ...budget, ...change });
  const money = (value: number) => formatMoney(value, BUDGET_CURRENCY, t, 0);
  const percentOf = (part: number, whole: number) => `${formatNumber(shareOf(part, whole) * 100, t, 0)}%`;
  const { income, costs, savings, moneyLeft } = summarizeBudget(budget);
  const ready = income !== null && costs !== null && savings !== null && moneyLeft !== null;
  const payment = moneyLeft === null ? null : parsePayment(paymentText, moneyLeft);
  const loans = existingLoans(budget) + (payment ?? 0);

  const confirmClear = () =>
    Alert.alert(t.clearBudget, t.clearBudgetHelp, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.clear,
        style: 'destructive',
        onPress: () => {
          clear();
          setPaymentText('');
        },
      },
    ]);

  return (
    <View style={styles.fill}>
      <View style={styles.hero}>
        <AppText variant="label" style={styles.heroLabel}>
          {t.budgetLeftMonthly}
        </AppText>
        {ready ? (
          <>
            <View style={styles.heroAmount} accessibilityLiveRegion="polite">
              <AppText style={styles.heroNumber}>{formatNumber(moneyLeft, t, 0)}</AppText>
              <AppText style={styles.heroUnit}>{t.denar}</AppText>
            </View>
            {moneyLeft < 0 ? (
              <AppText variant="caption" color="white">
                {t.budgetOverspent}
              </AppText>
            ) : null}
            <Bar
              track={TRACK_COLOR}
              parts={[
                { key: 'costs', share: shareOf(costs, income), color: colors.gold },
                { key: 'savings', share: shareOf(savings, income), color: SAVINGS_COLOR },
              ]}
            />
            <View style={styles.heroShares}>
              <AppText variant="caption" color="white">
                {t.distributedShare(percentOf(costs + savings, income))}
              </AppText>
              <AppText variant="caption" color="white">
                {t.remainingShare(percentOf(Math.max(0, moneyLeft), income))}
              </AppText>
            </View>
          </>
        ) : (
          <AppText color="white">{income === null ? t.enterIncome : t.invalidAmounts}</AppText>
        )}
      </View>
      <HeaderCurve />
      <Screen>
        <AppText variant="heading" accessibilityRole="header">
          {t.budgetMonthly}
        </AppText>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.grow}>
              <AppText variant="bodyStrong" color="navyDeep">
                {t.netIncome}
              </AppText>
              <AppText variant="caption" muted>
                {t.netIncomeHint}
              </AppText>
            </View>
            <AmountInput
              label={t.netIncome}
              value={budget.income}
              onChange={(value) => set({ income: value })}
              isValid={isAmount(budget.income)}
              unit={BUDGET_CURRENCY}
            />
          </View>

          <View style={[styles.row, styles.line]}>
            <View style={styles.grow}>
              <AppText variant="bodyStrong" color="navyDeep">
                {t.budgetTotalCosts}
              </AppText>
              <AppText variant="caption" muted>
                {t.totalCostsHint}
              </AppText>
            </View>
            {budget.byCategory ? (
              <View style={styles.total}>
                <AppText style={styles.totalNumber}>{costs === null ? t.noData : formatNumber(costs, t, 0)}</AppText>
                <AppText variant="caption" muted>
                  {BUDGET_CURRENCY}
                </AppText>
              </View>
            ) : (
              <AmountInput
                label={t.budgetTotalCosts}
                value={budget.costs}
                onChange={(value) => set({ costs: value })}
                isValid={isAmount(budget.costs)}
                unit={BUDGET_CURRENCY}
              />
            )}
          </View>
          {budget.byCategory
            ? budgetCategories.map((category) => (
                <View key={category} style={[styles.row, styles.subRow]}>
                  <View style={styles.grow}>
                    <AppText variant="label" color="navyDeep">
                      {t.budgetCategoryTitles[category]}
                    </AppText>
                    <AppText variant="caption" muted>
                      {t.budgetCategoryHints[category]}
                    </AppText>
                  </View>
                  <AmountInput
                    label={t.budgetCategoryTitles[category]}
                    value={budget[category]}
                    onChange={(value) => set({ [category]: value })}
                    isValid={isAmount(budget[category])}
                    unit={BUDGET_CURRENCY}
                  />
                </View>
              ))
            : null}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: budget.byCategory }}
            onPress={() => set({ byCategory: !budget.byCategory })}
            style={styles.toggle}>
            <AppIcon name={budget.byCategory ? 'remove' : 'add'} size={18} />
            <AppText variant="label" color="navy">
              {budget.byCategory ? t.totalOnly : t.byCategories}
            </AppText>
          </Pressable>

          <View style={[styles.row, styles.line]}>
            <View style={styles.grow}>
              <AppText variant="bodyStrong" color="navyDeep">
                {t.budgetCategoryTitles.savings}
              </AppText>
              <AppText variant="caption" muted>
                {t.optional}
              </AppText>
            </View>
            <AmountInput
              label={t.budgetCategoryTitles.savings}
              value={budget.savings}
              onChange={(value) => set({ savings: value })}
              isValid={isAmount(budget.savings)}
              unit={BUDGET_CURRENCY}
            />
          </View>
        </View>

        <View style={styles.card}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: loanOpen }}
            onPress={() => setLoanOpen(!loanOpen)}
            style={styles.row}>
            <View style={styles.iconBox}>
              <AppIcon name="calculator" size={20} />
            </View>
            <View style={styles.grow}>
              <AppText variant="bodyStrong" color="navyDeep">
                {t.planningLoan}
              </AppText>
              <AppText variant="caption" muted>
                {t.planningLoanCheck}
              </AppText>
            </View>
            <AppIcon name={loanOpen ? 'chevronUp' : 'chevronDown'} size={22} />
          </Pressable>
          {loanOpen ? (
            ready && moneyLeft > 0 ? (
              <View style={styles.loanBody}>
                <NumberField
                  label={t.chosenPayment}
                  value={paymentText}
                  onChange={setPaymentText}
                  isValid={payment !== null}
                  errorMessage={t.paymentLimit(money(moneyLeft))}
                  suffix={BUDGET_CURRENCY}
                />
                <View style={styles.valueRow}>
                  <AppText variant="label" muted style={styles.grow}>
                    {t.totalLoanObligations}
                  </AppText>
                  <AppText variant="label" color="navyDeep" style={styles.bold}>
                    {money(loans)}
                  </AppText>
                </View>
                <Bar track={colors.border} parts={[{ key: 'loans', share: shareOf(loans, income), color: colors.primary }]} />
                <AppText variant="caption" muted>
                  {t.shareOfIncome(percentOf(loans, income))}
                </AppText>
                {payment !== null ? (
                  <View style={[styles.afterPayment, styles.line]}>
                    <AppText variant="label" muted>
                      {t.leftAfterPayment}
                    </AppText>
                    <AppText variant="title" color="navyDeep">
                      {money(moneyLeft - payment)}
                    </AppText>
                  </View>
                ) : null}
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: payment === null }}
                  disabled={payment === null}
                  onPress={() => {
                    if (payment !== null) {
                      router.push(reverseSearchLink(payment));
                    }
                  }}
                  style={({ pressed }) => [styles.goldButton, payment === null && styles.disabled, pressed && styles.pressed]}>
                  <AppText variant="bodyStrong" color="onGold">
                    {t.searchLoanOffers}
                  </AppText>
                  <AppIcon name="arrowForward" size={20} color={colors.onGold} />
                </Pressable>
                <AppText variant="caption" muted>
                  {t.budgetLoanNote}
                </AppText>
              </View>
            ) : (
              <AppText muted>{ready ? t.budgetOverspent : t.enterIncome}</AppText>
            )
          ) : null}
        </View>

        <View style={styles.footer}>
          <Pressable
            accessibilityRole="link"
            accessibilityHint={t.brochurePage(brochures.money.title, BUDGET_PAGE)}
            onPress={() => openLink(`${brochures.money.url}#page=${BUDGET_PAGE}`)}
            style={styles.footerLink}>
            <AppText variant="label" color="navy">
              {t.personalFinanceGuide}
            </AppText>
            <AppIcon name="openArrow" size={16} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.clearBudget}
            onPress={confirmClear}
            style={styles.footerLink}>
            <AppText variant="label" color="navy">
              {t.deleteIt}
            </AppText>
          </Pressable>
        </View>
        <AppText variant="caption" muted>
          {t.budgetPrivacy}
        </AppText>
      </Screen>
    </View>
  );
}

const styles = themed(() =>
  StyleSheet.create({
    fill: { flex: 1 },
    hero: { gap: spacing.sm, paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.md, backgroundColor: HERO_TOP_COLOR },
    heroLabel: { color: '#DCE5F0' },
    heroAmount: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm },
    heroNumber: { fontFamily: fonts.bold, fontSize: 40, lineHeight: 48, color: colors.gold },
    heroUnit: { fontFamily: fonts.semiBold, fontSize: 20, color: colors.gold },
    heroShares: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
    card: {
      gap: spacing.md,
      padding: spacing.lg,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      boxShadow: '0px 4px 14px rgba(1, 36, 82, 0.08)',
    },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: minTouchSize },
    subRow: { paddingLeft: spacing.md, borderLeftWidth: 2, borderLeftColor: colors.gold },
    line: { paddingTop: spacing.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
    grow: { flex: 1 },
    bold: { fontFamily: fonts.bold },
    total: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
    totalNumber: { fontFamily: fonts.bold, fontSize: 22, color: colors.navyDeep },
    toggle: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: minTouchSize },
    iconBox: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radius.sm,
      backgroundColor: colors.bgLight,
    },
    bar: { flexDirection: 'row', height: 8, borderRadius: 4, overflow: 'hidden' },
    loanBody: { gap: spacing.md },
    valueRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    afterPayment: { gap: spacing.xs },
    goldButton: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      borderRadius: radius.md,
      backgroundColor: colors.gold,
    },
    disabled: { opacity: 0.5 },
    pressed: { opacity: 0.7 },
    footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
    footerLink: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, minHeight: minTouchSize },
  }),
);
