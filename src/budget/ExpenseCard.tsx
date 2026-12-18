import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { InputField } from '@/components/InputField';
import { NumberField } from '@/components/NumberField';
import { parseAmount } from '@/format/parseInput';
import { useTexts } from '@/i18n/language';
import { colors, themed, minTouchSize, radius, spacing } from '@/theme';

import { BUDGET_CURRENCY, type Expense } from './budget';

const MAX_NAME_LENGTH = 60;

type ExpenseCardProps = {
  expense: Expense;
  position: number;
  onChange: (expense: Expense) => void;
  onRemove: () => void;
};

export function ExpenseCard({ expense, position, onChange, onRemove }: ExpenseCardProps) {
  const t = useTexts();
  const title = t.expense(position);
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <AppText variant="bodyStrong" style={styles.title}>
          {title}
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.removeExpense(position)}
          onPress={onRemove}
          style={styles.remove}>
          <AppIcon name="remove" />
        </Pressable>
      </View>
      <InputField
        label={t.expenseName}
        accessibilityLabel={`${title}: ${t.expenseName}`}
        value={expense.name}
        onChange={(name) => onChange({ ...expense, name })}
        maxLength={MAX_NAME_LENGTH}
      />
      <NumberField
        label={t.amount}
        accessibilityLabel={`${title}: ${t.amount}`}
        value={expense.amount}
        onChange={(amount) => onChange({ ...expense, amount })}
        isValid={parseAmount(expense.amount) !== null}
        errorMessage={t.enterAmount}
        suffix={BUDGET_CURRENCY}
      />
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    paddingTop: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.bgLight,
  },
  header: { flexDirection: 'row', alignItems: 'center' },
  title: { flex: 1 },
  remove: {
    width: minTouchSize,
    height: minTouchSize,
    marginRight: -spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
