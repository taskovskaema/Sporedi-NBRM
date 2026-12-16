import { mapDeposits, mapLoans } from '@/api/mappers';
import {
  countActiveFilters,
  emptyDepositFilters,
  emptyLoanFilters,
  filterDeposits,
  filterLoans,
} from '@/offers/filters';
import { compareMacedonian, sortOffers, type SortKey } from '@/offers/sorting';

import depositFixture from './fixtures/deposit.json';
import loanFixture from './fixtures/loan.json';

const loans = mapLoans(loanFixture);
const deposits = mapDeposits(depositFixture);

describe('loan filters', () => {
  it('returns everything when no filter is active', () => {
    expect(filterLoans(loans, emptyLoanFilters)).toEqual(loans);
    expect(countActiveFilters(emptyLoanFilters)).toBe(0);
  });

  it('treats the term as the shortest acceptable maximum term, like the API', () => {
    const ids = filterLoans(loans, { ...emptyLoanFilters, termMonths: 240 }).map(({ id }) => id);
    const expected = loanFixture.data.filter((raw) => raw.deadlineMonths >= 240);
    expect(ids).toEqual(expected.map(({ loanId }) => loanId));
  });

  it('combines filters and several banks', () => {
    const banks = ['Стопанска Банка АД Скопје', 'НЛБ банка АД Скопје'];
    const filters = { ...emptyLoanFilters, loanType: 'Станбени', banks };
    const result = filterLoans(loans, filters);
    expect(result.length).toBeGreaterThan(0);
    expect(countActiveFilters(filters)).toBe(2);
    for (const loan of result) {
      expect(loan.loanType).toBe('Станбени');
      expect(banks).toContain(loan.bankName);
    }
  });
});

describe('deposit filters', () => {
  it('matches the exact term', () => {
    const result = filterDeposits(deposits, { ...emptyDepositFilters, termMonths: 12 });
    expect(result).toHaveLength(
      depositFixture.data.filter(({ deadlineMonths }) => deadlineMonths === 12).length,
    );
  });

  it('separates sight deposits', () => {
    const result = filterDeposits(deposits, { ...emptyDepositFilters, isSightDeposit: true });
    expect(result).toHaveLength(
      depositFixture.data.filter(({ isSightDeposit }) => isSightDeposit).length,
    );
  });
});

describe('sorting', () => {
  const keys: SortKey[] = ['nominalRate', 'totalCostRate', 'amount', 'term', 'bank'];

  it.each(keys)('keeps every loan when sorting by %s', (key) => {
    const ids = sortOffers(loans, { key, direction: 'desc' }).map(({ id }) => id);
    expect([...ids].sort()).toEqual(loans.map(({ id }) => id).sort());
  });

  it('orders by nominal rate in both directions', () => {
    const ascending = sortOffers(loans, { key: 'nominalRate', direction: 'asc' });
    const descending = sortOffers(loans, { key: 'nominalRate', direction: 'desc' });
    const rates = loanFixture.data.map((raw) => raw.nominalInterestRate);
    expect(ascending[0]?.nominalRate).toBe(Math.min(...rates));
    expect(descending[0]?.nominalRate).toBe(Math.max(...rates));
  });

  it('puts missing values last in both directions', () => {
    for (const direction of ['asc', 'desc'] as const) {
      const sorted = sortOffers(deposits, { key: 'amount', direction });
      const firstMissing = sorted.findIndex(({ minAmount }) => minAmount === null);
      expect(firstMissing).toBeGreaterThan(0);
      expect(sorted.slice(firstMissing).every(({ minAmount }) => minAmount === null)).toBe(true);
    }
  });

  it('follows the Macedonian alphabet', () => {
    const letters = ['Ш', 'Ѓ', 'Ж', 'Д', 'Љ', 'Л', 'А', 'Џ'];
    expect(letters.sort(compareMacedonian).join('')).toBe('АДЃЖЛЉЏШ');
  });
});
