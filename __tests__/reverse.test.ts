import { mapLoans } from '@/api/mappers';
import type { Loan } from '@/api/types';
import { monthlyPayment } from '@/finance/loan';
import { formatNumber } from '@/format/format';
import { reverseSearch, type ReverseCriteria } from '@/reverse/reverseSearch';
import { mk } from '@/i18n/mk';

import loanFixture from './fixtures/loan.json';

const loans = mapLoans(loanFixture);
const criteria: ReverseCriteria = {
  payment: 5000,
  months: 84,
  currency: 'МКД',
  loanType: null,
  neededAmount: null,
};

describe('reverse search', () => {
  const { matches, skipped } = reverseSearch(loans, criteria);

  it('finds the reference amount on a real 5.5 % offer', () => {
    const match = matches.find(({ loan }) => loan.id === 61867);
    expect(formatNumber(match?.principal ?? null, mk)).toBe('347.946,08');
    const payment = monthlyPayment({
      principal: match?.principal ?? 0,
      annualRate: 5.5,
      months: 84,
    });
    expect(formatNumber(payment, mk)).toBe('5.000,00');
  });

  it('caps the amount and recalculates the total', () => {
    const match = matches.find(({ loan }) => loan.id === 61866);
    expect(match?.principal).toBe(300000);
    expect(match?.isCapped).toBe(true);
    expect(formatNumber(match?.summary.totalPaid ?? null, mk)).toBe('362.125,07');
  });

  it('lists only matching offers from the highest amount', () => {
    const amounts = matches.map(({ principal }) => principal);
    expect(amounts).toEqual([...amounts].sort((first, second) => second - first));
    for (const { loan, principal, summary } of matches) {
      expect(loan.currency).toBe('МКД');
      expect(loan.maxTermMonths).toBeGreaterThanOrEqual(84);
      expect(principal).toBeLessThanOrEqual(loan.maxAmount ?? Infinity);
      expect(summary.monthlyPayment).toBeLessThanOrEqual(5000.000001);
    }
    const candidates = loans.filter(
      ({ currency, maxTermMonths }) => currency === 'МКД' && (maxTermMonths ?? 0) >= 84,
    );
    expect(matches.length + skipped).toBe(candidates.length);
  });

  it('applies loan type and needed amount', () => {
    const result = reverseSearch(loans, {
      ...criteria,
      loanType: 'Потрошувачки-ненаменски',
      neededAmount: 345000,
    });
    expect(result.matches.length).toBeGreaterThan(0);
    for (const { loan, principal } of result.matches) {
      expect(loan.loanType).toBe('Потрошувачки-ненаменски');
      expect(principal).toBeGreaterThanOrEqual(345000);
    }
  });

  it('does not calculate single repayment loans or missing rates', () => {
    const single = loans.find(({ id }) => id === 61901) as Loan;
    const unknown = { ...(loans.find(({ id }) => id === 61867) as Loan), nominalRate: null };
    expect(reverseSearch([single, unknown], { ...criteria, months: 12 })).toEqual({
      matches: [],
      skipped: 2,
    });
  });
});
