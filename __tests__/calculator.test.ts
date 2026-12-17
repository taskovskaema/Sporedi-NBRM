import { mapDeposits, mapLoans } from '@/api/mappers';
import { reverseSearchLink } from '@/budget/budget';
import {
  borrowCalculatorLink,
  borrowForOffer,
  borrowForRate,
  checkDepositOffer,
  depositCalculatorLink,
  depositOutcome,
  loanCalculatorLink,
  manualLoanOffer,
  matchingDeposits,
  readDepositMode,
  readLoanMode,
  readTab,
  stepAmount,
  stepMonths,
} from '@/calculator/calculatorModel';
import { checkCalculation } from '@/calculators/offerCalculation';
import { requiredPrincipal, summarizeDeposit } from '@/finance/deposit';
import { monthlyPayment } from '@/finance/loan';
import { formatNumber } from '@/format/format';
import { parseAmount } from '@/format/parseInput';
import { en } from '@/i18n/en';
import { mk } from '@/i18n/mk';
import { toolList } from '@/navigation/tools';

import depositFixture from './fixtures/deposit.json';
import loanFixture from './fixtures/loan.json';

const loans = mapLoans(loanFixture);
const deposits = mapDeposits(depositFixture);
const money = (value: number | null | undefined) => formatNumber(value ?? null, mk);

describe('loan tab, how much will I pay', () => {
  it.each([
    ['300000', 5.5, '84', '4.311,01', '362.125,07', '62.125,07'],
    ['1500000', 5.5, '120', '16.278,94', '1.953.473,00', '453.473,00'],
    ['3000000', 4.5, '84', '41.700,48', '3.502.840,65', '502.840,65'],
    ['100000', 0, '12', '8.333,33', '100.000,00', '0,00'],
  ])('P %s at %d %% for %s months with a typed rate', (amountText, rate, monthsText, payment, total, interest) => {
    const check = checkCalculation(manualLoanOffer(rate, 'МКД'), { amountText, monthsText });
    expect(check.status).toBe('ready');
    if (check.status === 'ready') {
      expect(money(check.summary.monthlyPayment)).toBe(payment);
      expect(money(check.summary.totalPaid)).toBe(total);
      expect(money(check.summary.totalInterest)).toBe(interest);
    }
  });

  it('gives the same result for a real 5.5 % offer as the offer details screen', () => {
    const offer = loans.find(({ id }) => id === 61867);
    expect(offer?.nominalRate).toBe(5.5);
    const check = offer ? checkCalculation(offer, { amountText: '300000', monthsText: '84' }) : null;
    expect(check?.status === 'ready' ? money(check.summary.monthlyPayment) : null).toBe('4.311,01');
  });

  it('waits for a rate when no offer is selected', () => {
    const check = checkCalculation(manualLoanOffer(null, 'МКД'), { amountText: '300000', monthsText: '84' });
    expect(check).toEqual({ status: 'invalid', errors: ['rateMissing'] });
  });

  it('keeps the offer limits', () => {
    const offer = loans.find(({ maxAmount, maxTermMonths }) => maxAmount !== null && maxTermMonths !== null);
    if (!offer || offer.maxAmount === null || offer.maxTermMonths === null) {
      throw new Error('fixture has no offer with limits');
    }
    const check = checkCalculation(offer, {
      amountText: String(offer.maxAmount + 1),
      monthsText: String(offer.maxTermMonths + 1),
    });
    expect(check.status === 'invalid' ? check.errors : []).toEqual(
      expect.arrayContaining(['amountTooHigh', 'termTooLong']),
    );
  });
});

describe('loan tab, how much can I borrow', () => {
  it('finds the reference amount with a typed rate and round-trips to the payment', () => {
    const result = borrowForRate(5.5, 5000, 84);
    expect(result.status).toBe('ready');
    if (result.status === 'ready') {
      expect(money(result.principal)).toBe('347.946,08');
      expect(money(monthlyPayment({ principal: result.principal, annualRate: 5.5, months: 84 }))).toBe('5.000,00');
    }
  });

  it('finds the same amount for a real 5.5 % offer', () => {
    const offer = loans.find(({ id }) => id === 61867);
    const result = offer ? borrowForOffer(offer, 5000, 84) : null;
    expect(result?.status === 'ready' ? money(result.principal) : null).toBe('347.946,08');
  });

  it('refuses a term over the offer maximum and single-payment loans', () => {
    const offer = loans.find(({ id }) => id === 61867);
    if (!offer || offer.maxTermMonths === null) {
      throw new Error('fixture offer missing');
    }
    expect(borrowForOffer(offer, 5000, offer.maxTermMonths + 1)).toEqual({ status: 'termTooLong' });
    const single = loans.find(({ details }) => /еднократн[а-ш]*\s+(доспевање|отплата|враќање)/i.test(details ?? ''));
    if (single) {
      expect(borrowForOffer(single, 5000, 12)).toEqual({ status: 'singleRepayment' });
    }
  });
});

describe('deposit tab', () => {
  it.each([
    [100000, 2.6, 36, '7.800,00', '107.800,00'],
    [100000, 1.1, 12, '1.100,00', '101.100,00'],
    [50000, 0.3, 3, '37,50', '50.037,50'],
  ])('earns on %d at %d %% for %d months', (amount, rate, months, interest, payout) => {
    const outcome = depositOutcome(rate, months, { kind: 'amount', amount });
    expect(money(outcome?.summary.interest)).toBe(interest);
    expect(money(outcome?.summary.payout)).toBe(payout);
  });

  it.each([
    [7800, 2.6, 36, '100.000,00'],
    [1100, 1.1, 12, '100.000,00'],
    [37.5, 0.3, 3, '50.000,00'],
  ])('needs a deposit for %d interest at %d %% for %d months', (interest, rate, months, principal) => {
    const outcome = depositOutcome(rate, months, { kind: 'interest', interest });
    expect(money(outcome?.principal)).toBe(principal);
    expect(money(outcome?.summary.interest)).toBe(money(interest));
  });

  it('round-trips the inverse through the simple-interest formula', () => {
    for (const [interest, rate, months] of [
      [1234.56, 1.1, 12],
      [5000, 3.1, 24],
      [0.01, 0.46, 1],
      [987654.32, 2.06, 60],
    ] as const) {
      const principal = requiredPrincipal({ interest, annualRate: rate, months });
      const summary = principal === null ? null : summarizeDeposit({ principal, annualRate: rate, months });
      expect(summary?.interest).toBeCloseTo(interest, 8);
    }
  });

  it('cannot reach any interest at a 0 % rate or with invalid inputs', () => {
    expect(requiredPrincipal({ interest: 100, annualRate: 0, months: 12 })).toBeNull();
    expect(requiredPrincipal({ interest: 0, annualRate: 1, months: 12 })).toBeNull();
    expect(requiredPrincipal({ interest: 100, annualRate: 1, months: 2.5 })).toBeNull();
  });

  it('only calculates fixed-rate offers for their exact term', () => {
    const variable = deposits.find(({ id }) => id === 119595);
    const fixed = deposits.find(({ id }) => id === 96109);
    if (!variable || !fixed) {
      throw new Error('fixture offers missing');
    }
    expect(checkDepositOffer(variable, 12, { kind: 'amount', amount: 100000 })).toEqual({
      status: 'unavailable',
      reason: 'notFixedRate',
    });
    expect(checkDepositOffer(fixed, 6, { kind: 'amount', amount: 100000 })).toEqual({
      status: 'termMismatch',
      termMonths: 12,
    });
    const ready = checkDepositOffer(fixed, 12, { kind: 'amount', amount: 100000 });
    expect(ready.status === 'ready' ? money(ready.outcome.summary.interest) : null).toBe('600,00');
    expect(checkDepositOffer(fixed, 12, { kind: 'amount', amount: 500 })).toEqual({
      status: 'belowMinimum',
      minAmount: 1000,
      outcome: null,
    });
  });

  it('lists real fixed-rate offers with the same currency and term, highest interest first', () => {
    const matches = matchingDeposits(deposits, 'МКД', 12, { kind: 'amount', amount: 100000 });
    expect(matches.length).toBeGreaterThan(0);
    expect(matches.every(({ deposit }) => deposit.currency === 'МКД' && deposit.termMonths === 12)).toBe(true);
    expect(matches.every(({ deposit }) => deposit.rateType === 'Фиксна')).toBe(true);
    expect(matches.map(({ deposit }) => deposit.id)).not.toContain(119595);
    expect(matches[0]?.deposit.id).toBe(119621);
    const first = matches[0]?.check;
    expect(first?.status === 'ready' ? money(first.outcome.summary.interest) : null).toBe('3.100,00');
  });

  it('lists the deposit each offer needs, smallest first, and marks the minimum amount', () => {
    const matches = matchingDeposits(deposits, 'МКД', 12, { kind: 'interest', interest: 1100 });
    const first = matches[0];
    expect(first?.deposit.id).toBe(119621);
    expect(first?.check.status).toBe('belowMinimum');
    const atRate = matches.find(({ deposit }) => deposit.id === 119788)?.check;
    expect(atRate?.status === 'ready' ? money(atRate.outcome.principal) : null).toBe('42.307,69');
  });
});

describe('calculator links', () => {
  it('opens the loan tab in borrow mode from Мојот буџет with the leftover amount', () => {
    const link = reverseSearchLink(21299.5);
    expect(link.pathname).toBe('/calculator');
    expect(readTab(link.params.tab)).toBe('loan');
    expect(readLoanMode(link.params.mode)).toBe('borrow');
    expect(parseAmount(link.params.payment ?? '')).toBe(21299.5);
    expect(link.params.currency).toBe('МКД');
  });

  it('redirects the old routes to the same screen', () => {
    expect(borrowCalculatorLink('5000,00', 'ЕУР').params).toEqual({
      tab: 'loan',
      mode: 'borrow',
      payment: '5000,00',
      currency: 'ЕУР',
    });
    expect(loanCalculatorLink({ offerId: '61867', amount: '120000', months: undefined }).params).toEqual({
      tab: 'loan',
      mode: 'payment',
      offerId: '61867',
      amount: '120000',
    });
    expect(depositCalculatorLink('96109').params).toEqual({ tab: 'deposit', mode: 'earn', offerId: '96109' });
    expect(readTab(undefined)).toBe('loan');
    expect(readDepositMode('invest')).toBe('invest');
    expect(readDepositMode('other')).toBe('earn');
  });

  it('shows one calculator in the menu instead of the old three', () => {
    const hrefs = toolList(mk).map(({ href }) => href);
    expect(hrefs).toContain('/calculator');
    for (const old of ['/loan-calculator', '/savings-calculator', '/reverse-search']) {
      expect(hrefs).not.toContain(old);
    }
  });
});

describe('calculator inputs', () => {
  it('steps amounts to round values and never below zero', () => {
    expect(stepAmount(null, 10000, 1)).toBe('10000');
    expect(stepAmount(123456, 10000, 1)).toBe('130000');
    expect(stepAmount(123456, 10000, -1)).toBe('120000');
    expect(stepAmount(5000, 10000, -1)).toBe('');
  });

  it('steps months by years within 1 to 600', () => {
    expect(stepMonths(null, 12, 1, 600)).toBe('12');
    expect(stepMonths(30, 12, 1, 600)).toBe('36');
    expect(stepMonths(30, 12, -1, 600)).toBe('24');
    expect(stepMonths(12, 12, -1, 600)).toBe('1');
    expect(stepMonths(600, 12, 1, 600)).toBe('600');
  });

  it('shows the term in years under the months', () => {
    expect(mk.termInYearsHint(60)).toBe('5 години');
    expect(mk.termInYearsHint(12)).toBe('1 година');
    expect(mk.termInYearsHint(30)).toBe('2 години и 6 месеци');
    expect(mk.termInYearsHint(6)).toBe('');
    expect(en.termInYearsHint(60)).toBe('5 years');
  });
});
