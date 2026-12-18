import { borrowCalculatorLink } from '@/calculator/calculatorModel';
import { DENAR } from '@/format/format';
import { parseAmount, toAmountText } from '@/format/parseInput';

export type BudgetCategory = 'fixed' | 'variable' | 'loans' | 'savings';

export const budgetCategories: readonly BudgetCategory[] = ['fixed', 'variable', 'loans', 'savings'];

export type Budget = { income: string } & Record<BudgetCategory, string>;

export type BudgetSummary = {
  income: number | null;
  costs: number | null;
  savings: number | null;
  moneyLeft: number | null;
};

export const BUDGET_CURRENCY = DENAR;

export const emptyBudget: Budget = { income: '', fixed: '', variable: '', loans: '', savings: '' };

const toCents = (value: number): number => Math.round(value * 100);

const amountOf = (text: string): number | null => (text.trim() === '' ? 0 : parseAmount(text));

export function summarizeBudget(budget: Budget): BudgetSummary {
  const fixed = amountOf(budget.fixed);
  const variable = amountOf(budget.variable);
  const loans = amountOf(budget.loans);
  const savings = amountOf(budget.savings);
  const costs = fixed === null || variable === null || loans === null ? null : fixed + variable + loans;
  const income = parseAmount(budget.income);
  return {
    income,
    costs,
    savings,
    moneyLeft: income === null || costs === null || savings === null ? null : income - costs - savings,
  };
}

export const categoryAmount = (budget: Budget, category: BudgetCategory): number | null =>
  amountOf(budget[category]);

export function shareOf(part: number, whole: number): number {
  return whole > 0 ? Math.max(0, part / whole) : 0;
}

export function parsePayment(input: string, moneyLeft: number): number | null {
  const payment = parseAmount(input);
  return payment !== null && toCents(payment) > 0 && toCents(payment) <= toCents(moneyLeft)
    ? payment
    : null;
}

export const reverseSearchLink = (payment: number) =>
  borrowCalculatorLink(toAmountText(payment), BUDGET_CURRENCY);

const textOf = (value: unknown): string => (typeof value === 'string' ? value : '');

function oldExpensesTotal(expenses: unknown): string {
  if (!Array.isArray(expenses)) {
    return '';
  }
  const amounts = expenses
    .map((expense: unknown) =>
      typeof expense === 'object' && expense !== null ? textOf((expense as { amount?: unknown }).amount) : '',
    )
    .filter((amount) => amount.trim() !== '')
    .map(parseAmount);
  if (amounts.length === 0 || amounts.some((amount) => amount === null)) {
    return '';
  }
  return toAmountText(amounts.reduce<number>((total, amount) => total + (amount ?? 0), 0));
}

export function parseBudget(stored: string | null): Budget {
  try {
    const value: unknown = JSON.parse(stored ?? 'null');
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return emptyBudget;
    }
    const saved = value as Record<string, unknown>;
    return {
      income: textOf(saved.income),
      fixed: 'fixed' in saved ? textOf(saved.fixed) : oldExpensesTotal(saved.expenses),
      variable: textOf(saved.variable),
      loans: textOf(saved.loans),
      savings: textOf(saved.savings),
    };
  } catch {
    return emptyBudget;
  }
}
