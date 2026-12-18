import {
  emptyBudget,
  existingLoans,
  parseBudget,
  parsePayment,
  reverseSearchLink,
  shareOf,
  summarizeBudget,
  type Budget,
} from '@/budget/budget';
import { parseAmount } from '@/format/parseInput';

const budgetOf = (income: string, fixed = '', variable = '', loans = '', savings = ''): Budget => ({
  income,
  costs: '',
  savings,
  byCategory: true,
  fixed,
  variable,
  loans,
});

describe('budget calculation', () => {
  it('subtracts costs and planned savings from the income', () => {
    expect(summarizeBudget(budgetOf('100.000', '22.000', '23.000', '8.000', '10.000'))).toEqual({
      income: 100000,
      costs: 53000,
      savings: 10000,
      moneyLeft: 37000,
    });
  });

  it('uses the single total when costs are not split by category', () => {
    const total: Budget = { ...budgetOf('100000', '1', '1', '1', '5000'), byCategory: false, costs: '40.000' };
    expect(summarizeBudget(total)).toEqual({ income: 100000, costs: 40000, savings: 5000, moneyLeft: 55000 });
    expect(existingLoans(total)).toBe(0);
    expect(existingLoans(budgetOf('100000', '', '', '8000'))).toBe(8000);
  });

  it('treats empty categories as zero', () => {
    expect(summarizeBudget(budgetOf('45000')).moneyLeft).toBe(45000);
  });

  it('gives a negative result when costs are higher', () => {
    expect(summarizeBudget(budgetOf('1000', '1500')).moneyLeft).toBe(-500);
  });

  it('does not calculate with missing or invalid amounts', () => {
    expect(summarizeBudget(emptyBudget).moneyLeft).toBeNull();
    expect(summarizeBudget(budgetOf('1000', 'abc')).moneyLeft).toBeNull();
    expect(summarizeBudget(budgetOf('1000', '', '', '', 'x')).moneyLeft).toBeNull();
  });

  it('gives shares of the income without dividing by zero', () => {
    expect(shareOf(23000, 100000)).toBeCloseTo(0.23);
    expect(shareOf(5, 0)).toBe(0);
  });
});

describe('stored budget', () => {
  it('is restored as it was entered', () => {
    const budget = budgetOf('45.000', '12.500,50', '3000', '', '1000');
    expect(parseBudget(JSON.stringify(budget))).toEqual(budget);
  });

  it('moves an older list of expenses into fixed costs', () => {
    expect(
      parseBudget('{"income":"45000","expenses":[{"id":1,"name":"","amount":"12.500,50"},{"id":2,"name":"","amount":"500"}]}'),
    ).toEqual(budgetOf('45000', '13000,50'));
    expect(parseBudget('{"income":"45000","costs":"20000","savings":"","fixed":"","variable":"","loans":""}').byCategory).toBe(false);
  });

  it('survives missing or damaged data', () => {
    for (const stored of [null, '', 'null', '5', '[', '[]', '{}']) {
      expect(parseBudget(stored)).toEqual(emptyBudget);
    }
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
