import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import {
  BUDGET_CURRENCY,
  budgetCategories,
  categoryAmount,
  parsePayment,
  reverseSearchLink,
  shareOf,
  summarizeBudget,
  type BudgetCategory,
} from '@/budget/budget';
import { useBudget } from '@/budget/useBudget';
import { AppIcon, type IconName } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { LinkRow } from '@/components/LinkRow';
import { NumberField } from '@/components/NumberField';
import { Screen } from '@/components/Screen';
import { formatMoney, formatNumber } from '@/format/format';
import { parseAmount } from '@/format/parseInput';
import { brochures } from '@/glossary/terms';
import { useTexts } from '@/i18n/language';
import { openLink } from '@/navigation/openLink';
import { colors, fonts, minTouchSize, radius, spacing, themed } from '@/theme';

const BUDGET_PAGE = 32;
const SAVINGS_COLOR = '#7FA6D6';
const REMAINING_COLOR = '#3E5A82';

const categoryIcons: Readonly<Record<BudgetCategory, IconName>> = {
  fixed: 'home',
  variable: 'cart',
  loans: 'card',
  savings: 'piggy',
};

type BarPart = { key: string; share: number; color: string };

function Bar({ parts, track }: { parts: readonly BarPart[]; track: string }) {
  return (
    <View style={[styles.bar, { backgroundColor: track }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {parts.map(({ key, share, color }) =>
        share > 0 ? <View key={key} style={{ flex: share, backgroundColor: color }} /> : null,
      )}
      <View style={{ flex: Math.max(0, 1 - parts.reduce((total, { share }) => total + share, 0)) }} />
    </View>
  );
}

export default function BudgetScreen() {
  const t = useTexts();
  const router = useRouter();
  const { budget, update, clear } = useBudget();
  const [paymentText, setPaymentText] = useState('');
  const [editing, setEditing] = useState<BudgetCategory | null>(null);
  const [draft, setDraft] = useState('');
  const [loanOpen, setLoanOpen] = useState(true);

  if (budget === null) {
    return <Screen>{null}</Screen>;
  }

  const money = (value: number) => formatMoney(value, BUDGET_CURRENCY, t, 0);
  const { income, costs, savings, moneyLeft } = summarizeBudget(budget);
  const payment = moneyLeft === null ? null : parsePayment(paymentText, moneyLeft);
  const isEmpty = budgetCategories.every((category) => budget[category] === '') && budget.income === '';
  const existingLoans = categoryAmount(budget, 'loans') ?? 0;
  const draftValid = draft.trim() === '' || parseAmount(draft) !== null;

  const openEditor = (category: BudgetCategory) => {
    setDraft(budget[category]);
    setEditing(category);
  };
  const saveDraft = () => {
    if (editing && draftValid) {
      update({ ...budget, [editing]: draft });
      setEditing(null);
    }
  };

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
    <Screen>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <AppText variant="bodyStrong" color="navyDeep" style={styles.grow}>
            {t.budgetIncomeTitle}
          </AppText>
          <View style={styles.iconBox}>
            <AppIcon name="wallet" size={20} />
          </View>
        </View>
        <NumberField
          label={t.monthlyIncome}
          value={budget.income}
          onChange={(value) => update({ ...budget, income: value })}
          isValid={parseAmount(budget.income) !== null}
          errorMessage={t.enterAmount}
          suffix={BUDGET_CURRENCY}
        />
      </View>

      <AppText variant="heading" accessibilityRole="header">
        {t.budgetDistribution}
      </AppText>
      <View style={[styles.card, styles.list]}>
        {budgetCategories.map((category, index) => {
          const amount = categoryAmount(budget, category);
          const title = t.budgetCategoryTitles[category];
          return (
            <Pressable
              key={category}
              accessibilityRole="button"
              accessibilityLabel={`${title}: ${amount === null ? t.noData : money(amount)}`}
              accessibilityHint={t.editAmountOf(title)}
              onPress={() => openEditor(category)}
              style={({ pressed }) => [styles.row, index > 0 && styles.rowLine, pressed && styles.pressed]}>
              <View style={styles.iconBox}>
                <AppIcon name={categoryIcons[category]} size={20} />
              </View>
              <View style={styles.grow}>
                <AppText variant="label" color="navyDeep" style={styles.bold}>
                  {title}
                </AppText>
                <AppText variant="caption" muted>
                  {t.budgetCategoryHints[category]}
                </AppText>
              </View>
              <AppText variant="label" color="navyDeep" style={styles.bold}>
                {amount === null ? t.noData : money(amount)}
              </AppText>
              <AppIcon name="chevronRight" size={20} />
            </Pressable>
          );
        })}
      </View>

      {income !== null && costs !== null && savings !== null && moneyLeft !== null ? (
        <View style={styles.summary} accessibilityLiveRegion="polite">
          <AppText variant="label" color="white">
            {t.budgetLeftMonthly}
          </AppText>
          <AppText style={styles.summaryNumber}>{money(moneyLeft)}</AppText>
          {moneyLeft < 0 ? (
            <AppText variant="caption" color="white">
              {t.budgetOverspent}
            </AppText>
          ) : null}
          <Bar
            track={REMAINING_COLOR}
            parts={[
              { key: 'costs', share: shareOf(costs, income), color: colors.gold },
              { key: 'savings', share: shareOf(savings, income), color: SAVINGS_COLOR },
            ]}
          />
          <View style={styles.legend}>
            <View style={styles.legendRow}>
              <View style={[styles.dot, { backgroundColor: colors.gold }]} />
              <AppText variant="caption" color="white" style={styles.grow}>
                {t.budgetTotalCosts}
              </AppText>
              <AppText variant="caption" color="white" style={styles.bold}>
                {money(costs)}
              </AppText>
            </View>
            <View style={styles.legendRow}>
              <View style={[styles.dot, { backgroundColor: SAVINGS_COLOR }]} />
              <AppText variant="caption" color="white" style={styles.grow}>
                {t.budgetCategoryTitles.savings}
              </AppText>
              <AppText variant="caption" color="white" style={styles.bold}>
                {money(savings)}
              </AppText>
            </View>
            <View style={styles.legendRow}>
              <View style={[styles.dot, { backgroundColor: REMAINING_COLOR }]} />
              <AppText variant="caption" color="white" style={styles.grow}>
                {t.budgetRemaining}
              </AppText>
              <AppText variant="caption" color="white" style={styles.bold}>
                {`${formatNumber(shareOf(Math.max(0, moneyLeft), income) * 100, t, 0)} %`}
              </AppText>
            </View>
          </View>
        </View>
      ) : (
        <AppText muted>{costs === null || savings === null ? t.invalidAmounts : t.enterIncome}</AppText>
      )}

      {income !== null && moneyLeft !== null && moneyLeft > 0 ? (
        <View style={styles.card}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: loanOpen }}
            onPress={() => setLoanOpen(!loanOpen)}
            style={styles.cardHeader}>
            <View style={styles.iconBox}>
              <AppIcon name="calculator" size={20} />
            </View>
            <View style={styles.grow}>
              <AppText variant="bodyStrong" color="navyDeep">
                {t.planningLoan}
              </AppText>
              <AppText variant="caption" muted>
                {t.planningLoanHint}
              </AppText>
            </View>
            <AppIcon name={loanOpen ? 'chevronUp' : 'chevronDown'} size={22} />
          </Pressable>
          {loanOpen ? (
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
                  {money(existingLoans + (payment ?? 0))}
                </AppText>
              </View>
              <Bar
                track={colors.border}
                parts={[{ key: 'loans', share: shareOf(existingLoans + (payment ?? 0), income), color: colors.primary }]}
              />
              <AppText variant="caption" muted>
                {t.shareOfIncome(`${formatNumber(shareOf(existingLoans + (payment ?? 0), income) * 100, t, 0)} %`)}
              </AppText>
              {payment !== null ? (
                <View style={styles.afterPayment}>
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
          ) : null}
        </View>
      ) : null}

      <AppText variant="caption" muted>
        {t.budgetPrivacy}
      </AppText>
      {isEmpty ? null : <Button title={t.clearBudget} icon="remove" variant="secondary" onPress={confirmClear} />}
      <LinkRow
        title={t.budgetSource(t.brochurePage(brochures.money.title, BUDGET_PAGE))}
        icon="education"
        onPress={() => openLink(`${brochures.money.url}#page=${BUDGET_PAGE}`)}
      />

      <BottomSheet
        visible={editing !== null}
        title={editing ? t.budgetCategoryTitles[editing] : ''}
        onClose={() => setEditing(null)}
        footer={<Button title={t.saveShort} disabled={!draftValid} onPress={saveDraft} />}>
        {editing ? (
          <NumberField
            label={t.budgetCategoryHints[editing]}
            value={draft}
            onChange={setDraft}
            isValid={draftValid}
            errorMessage={t.enterAmount}
            suffix={BUDGET_CURRENCY}
          />
        ) : null}
      </BottomSheet>
    </Screen>
  );
}

const styles = themed(() =>
  StyleSheet.create({
    card: {
      gap: spacing.md,
      padding: spacing.lg,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      boxShadow: '0px 4px 14px rgba(1, 36, 82, 0.08)',
    },
    cardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: minTouchSize },
    iconBox: {
      width: 36,
      height: 36,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radius.sm,
      backgroundColor: colors.bgLight,
    },
    grow: { flex: 1 },
    bold: { fontFamily: fonts.bold },
    list: { gap: 0, paddingVertical: spacing.xs },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 64, paddingVertical: spacing.md },
    rowLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
    pressed: { opacity: 0.7 },
    summary: { gap: spacing.md, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.primaryDeep },
    summaryNumber: { fontFamily: fonts.bold, fontSize: 34, lineHeight: 42, color: colors.gold },
    bar: { flexDirection: 'row', height: 8, borderRadius: 4, overflow: 'hidden' },
    legend: { gap: spacing.sm },
    legendRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    dot: { width: 10, height: 10, borderRadius: 2 },
    loanBody: { gap: spacing.md },
    valueRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    afterPayment: { gap: spacing.xs, paddingTop: spacing.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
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
  }),
);
