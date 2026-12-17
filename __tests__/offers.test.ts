import { mapDeposits, mapLoans } from '@/api/mappers';
import { compareMacedonian, sortOffers, type SortKey } from '@/offers/sorting';

import depositFixture from './fixtures/deposit.json';
import loanFixture from './fixtures/loan.json';

const loans = mapLoans(loanFixture);
const deposits = mapDeposits(depositFixture);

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
