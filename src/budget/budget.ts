import { borrowCalculatorLink } from '@/calculator/calculatorModel';
import { DENAR } from '@/format/format';
import { parseAmount, toAmountText } from '@/format/parseInput';

export type Expense = { id: number; name: string; amount: string };

export type Budget = { income: string; expenses: readonly Expense[] };

export type BudgetSummary = { totalExpenses: number | null; moneyLeft: number | null };

export const BUDGET_CURRENCY = DENAR;

export const emptyBudget: Budget = { income: '', expenses: [] };

const toCents = (value: number): number => Math.round(value * 100);

export function summarizeBudget({ income, expenses }: Budget): BudgetSummary {
  const amounts = expenses
    .filter(({ amount }) => amount.trim() !== '')
    .map(({ amount }) => parseAmount(amount));
  const totalExpenses = amounts.reduce<number | null>(
    (total, amount) => (total === null || amount === null ? null : total + amount),
    0,
  );
  const incomeAmount = parseAmount(income);
  return {
    totalExpenses,
    moneyLeft:
      incomeAmount === null || totalExpenses === null ? null : incomeAmount - totalExpenses,
  };
}

export function addExpense(budget: Budget): Budget {
  const id = Math.max(0, ...budget.expenses.map((expense) => expense.id)) + 1;
  return { ...budget, expenses: [...budget.expenses, { id, name: '', amount: '' }] };
}

export const changeExpense = (budget: Budget, changed: Expense): Budget => ({
  ...budget,
  expenses: budget.expenses.map((expense) => (expense.id === changed.id ? changed : expense)),
});

export const removeExpense = (budget: Budget, id: number): Budget => ({
  ...budget,
  expenses: budget.expenses.filter((expense) => expense.id !== id),
});

export function parsePayment(input: string, moneyLeft: number): number | null {
  const payment = parseAmount(input);
  return payment !== null && toCents(payment) > 0 && toCents(payment) <= toCents(moneyLeft)
    ? payment
    : null;
}

export const reverseSearchLink = (payment: number) =>
  borrowCalculatorLink(toAmountText(payment), BUDGET_CURRENCY);

function isExpense(value: unknown): value is Expense {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const expense = value as Partial<Expense>;
  return (
    typeof expense.id === 'number' &&
    typeof expense.name === 'string' &&
    typeof expense.amount === 'string'
  );
}

export function parseBudget(stored: string | null): Budget {
  try {
    const value: unknown = JSON.parse(stored ?? 'null');
    if (typeof value !== 'object' || value === null) {
      return emptyBudget;
    }
    const { income, expenses } = value as Partial<Record<keyof Budget, unknown>>;
    return {
      income: typeof income === 'string' ? income : '',
      expenses: Array.isArray(expenses) ? expenses.filter(isExpense) : [],
    };
  } catch {
    return emptyBudget;
  }
}
