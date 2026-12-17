import {
  addExpense,
  changeExpense,
  emptyBudget,
  parseBudget,
  parsePayment,
  removeExpense,
  reverseSearchLink,
  summarizeBudget,
  type Budget,
} from '@/budget/budget';
import { parseAmount } from '@/format/parseInput';

const budgetOf = (income: string, ...amounts: string[]): Budget => ({
  income,
  expenses: amounts.map((amount, index) => ({ id: index + 1, name: '', amount })),
});

describe('budget calculation', () => {
  it('adds the expenses and subtracts them from the income', () => {
    expect(summarizeBudget(budgetOf('45.000', '12.500,50', '8000', '3 200'))).toEqual({
      totalExpenses: 23700.5,
      moneyLeft: 21299.5,
    });
  });

  it('keeps the whole income when there are no expenses', () => {
    expect(summarizeBudget(budgetOf('45000'))).toEqual({ totalExpenses: 0, moneyLeft: 45000 });
  });

  it('skips expenses without an amount', () => {
    expect(summarizeBudget(budgetOf('1000', '', ' ', '400')).moneyLeft).toBe(600);
  });

  it('gives a negative result when the expenses are higher', () => {
    expect(summarizeBudget(budgetOf('1000', '1500')).moneyLeft).toBe(-500);
  });

  it('does not calculate with missing or invalid amounts', () => {
    expect(summarizeBudget(emptyBudget)).toEqual({ totalExpenses: 0, moneyLeft: null });
    expect(summarizeBudget(budgetOf('', '400'))).toEqual({ totalExpenses: 400, moneyLeft: null });
    expect(summarizeBudget(budgetOf('1000', '400', 'abc'))).toEqual({
      totalExpenses: null,
      moneyLeft: null,
    });
  });
});

describe('expense list', () => {
  it('adds, changes and removes expenses without reusing a present id', () => {
    const two = addExpense(addExpense(emptyBudget));
    expect(two.expenses.map(({ id }) => id)).toEqual([1, 2]);
    const changed = changeExpense(two, { id: 2, name: 'Струја', amount: '2000' });
    expect(changed.expenses[1]).toEqual({ id: 2, name: 'Струја', amount: '2000' });
    const removed = removeExpense(changed, 1);
    expect(removed.expenses).toEqual([{ id: 2, name: 'Струја', amount: '2000' }]);
    expect(addExpense(removed).expenses.map(({ id }) => id)).toEqual([2, 3]);
  });
});

describe('stored budget', () => {
  it('is restored as it was entered', () => {
    const budget = budgetOf('45.000', '12.500,50');
    expect(parseBudget(JSON.stringify(budget))).toEqual(budget);
  });

  it('survives missing or damaged data', () => {
    for (const stored of [null, '', 'null', '5', '[', '[]', '{}']) {
      expect(parseBudget(stored)).toEqual(emptyBudget);
    }
    expect(parseBudget('{"income":5,"expenses":[null,{"id":1},{"id":2,"name":"","amount":"7"}]}')).toEqual({
      income: '',
      expenses: [{ id: 2, name: '', amount: '7' }],
    });
  });
});

describe('hand-off to the reverse search', () => {
  it('accepts an amount up to the money left', () => {
    expect(parsePayment('5.000', 21299.5)).toBe(5000);
    expect(parsePayment('21.299,50', 21299.5)).toBe(21299.5);
    expect(parsePayment('0,3', 0.4 - 0.1)).toBe(0.3);
  });

  it('rejects a missing, invalid or higher amount', () => {
    for (const input of ['', '0', '0,001', 'abc', '-5', '21299,51']) {
      expect(parsePayment(input, 21299.5)).toBeNull();
    }
    expect(parsePayment('1', -500)).toBeNull();
  });

  it('opens the loan tab of the calculator in borrow mode with the same amount in denars', () => {
    expect(reverseSearchLink(5000)).toEqual({
      pathname: '/calculator',
      params: { tab: 'loan', mode: 'borrow', payment: '5000,00', currency: 'МКД' },
    });
    for (const payment of [5000, 0.3, 21299.5, 1234567.89]) {
      expect(parseAmount(reverseSearchLink(payment).params.payment ?? '')).toBe(payment);
    }
  });
});
