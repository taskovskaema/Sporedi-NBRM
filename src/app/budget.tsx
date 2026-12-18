import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import {
  addExpense,
  BUDGET_CURRENCY,
  changeExpense,
  parsePayment,
  removeExpense,
  reverseSearchLink,
  summarizeBudget,
} from '@/budget/budget';
import { ExpenseCard } from '@/budget/ExpenseCard';
import { useBudget } from '@/budget/useBudget';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { LinkRow } from '@/components/LinkRow';
import { NumberField } from '@/components/NumberField';
import { Screen } from '@/components/Screen';
import { formatMoney } from '@/format/format';
import { parseAmount } from '@/format/parseInput';
import { brochures } from '@/glossary/terms';
import { useTexts } from '@/i18n/language';
import { openLink } from '@/navigation/openLink';
import { colors, themed, radius, spacing } from '@/theme';

const BUDGET_PAGE = 32;

export default function BudgetScreen() {
  const t = useTexts();
  const router = useRouter();
  const { budget, update, clear } = useBudget();
  const [paymentText, setPaymentText] = useState('');

  if (budget === null) {
    return <Screen>{null}</Screen>;
  }

  const { totalExpenses, moneyLeft } = summarizeBudget(budget);
  const payment = moneyLeft === null ? null : parsePayment(paymentText, moneyLeft);
  const isEmpty = budget.income === '' && budget.expenses.length === 0;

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
      <AppText>{t.budgetIntro}</AppText>
      <NumberField
        label={t.monthlyIncome}
        value={budget.income}
        onChange={(income) => update({ ...budget, income })}
        isValid={parseAmount(budget.income) !== null}
        errorMessage={t.enterAmount}
        suffix={BUDGET_CURRENCY}
      />

      <AppText variant="heading" accessibilityRole="header">
        {t.monthlyExpenses}
      </AppText>
      {budget.expenses.map((expense, index) => (
        <ExpenseCard
          key={expense.id}
          expense={expense}
          position={index + 1}
          onChange={(changed) => update(changeExpense(budget, changed))}
          onRemove={() => update(removeExpense(budget, expense.id))}
        />
      ))}
      <Button
        title={t.addExpense}
        icon="add"
        variant="secondary"
        onPress={() => update(addExpense(budget))}
      />

      {totalExpenses !== null ? (
        <View style={styles.result} accessibilityLiveRegion="polite">
          <AppText variant="label" color="white">
            {t.totalExpenses}
          </AppText>
          <AppText variant="heading" color="white">
            {formatMoney(totalExpenses, BUDGET_CURRENCY, t)}
          </AppText>
          {moneyLeft !== null ? (
            <>
              <AppText variant="label" color="white">
                {t.moneyLeft}
              </AppText>
              <AppText variant="title" color="gold">
                {formatMoney(moneyLeft, BUDGET_CURRENCY, t)}
              </AppText>
            </>
          ) : null}
        </View>
      ) : null}
      {moneyLeft === null ? (
        <AppText muted>{totalExpenses === null ? t.fixExpenses : t.enterIncome}</AppText>
      ) : null}
      {moneyLeft !== null && moneyLeft <= 0 ? <AppText muted>{t.noMoneyLeft}</AppText> : null}

      {moneyLeft !== null && moneyLeft > 0 ? (
        <>
          <NumberField
            label={t.chosenPayment}
            value={paymentText}
            onChange={setPaymentText}
            isValid={payment !== null}
            errorMessage={t.paymentLimit(formatMoney(moneyLeft, BUDGET_CURRENCY, t))}
            suffix={BUDGET_CURRENCY}
          />
          <Button
            title={t.searchLoansForPayment}
            icon="reverse"
            disabled={payment === null}
            onPress={() => {
              if (payment !== null) {
                router.push(reverseSearchLink(payment));
              }
            }}
          />
        </>
      ) : null}

      <AppText variant="caption" muted>
        {t.budgetPrivacy}
      </AppText>
      {isEmpty ? null : (
        <Button title={t.clearBudget} icon="remove" variant="secondary" onPress={confirmClear} />
      )}
      <LinkRow
        title={t.budgetSource(t.brochurePage(brochures.money.title, BUDGET_PAGE))}
        icon="education"
        onPress={() => openLink(`${brochures.money.url}#page=${BUDGET_PAGE}`)}
      />
    </Screen>
  );
}

const styles = themed(() => StyleSheet.create({
  result: {
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryDeep,
  },
}));
