import { mapDeposits, mapLoans } from '@/api/mappers';
import type { Deposit, Loan } from '@/api/types';
import {
  appliedDepositFor,
  carryDepositFromList,
  checkDepositCalculation,
  pendingDepositFor,
} from '@/calculators/depositCalculation';
import {
  appliedFor,
  carryFromList,
  checkCalculation,
  pendingFor,
  type ListValues,
} from '@/calculators/offerCalculation';
import { summarizeDeposit } from '@/finance/deposit';
import { summarizeLoan } from '@/finance/loan';
import { requiredLoan } from '@/offers/filters';

import depositFixture from './fixtures/deposit.json';
import loanFixture from './fixtures/loan.json';

const loans = mapLoans(loanFixture);
const deposits = mapDeposits(depositFixture);

const findLoan = (id: number): Loan => {
  const loan = loans.find((item) => item.id === id);
  if (!loan) {
    throw new Error(`fixture has no loan ${id}`);
  }
  return loan;
};

const findDeposit = (id: number): Deposit => {
  const deposit = deposits.find((item) => item.id === id);
  if (!deposit) {
    throw new Error(`fixture has no deposit ${id}`);
  }
  return deposit;
};

const euroLoan = findLoan(61894);
const housingLoan = findLoan(62020);
const fixedDeposit = findDeposit(96106);

const carry = (loan: Loan, values: ListValues) => carryFromList({}, {}, loan, values);

describe('carrying the list values into loan details', () => {
  it('uses real fixture offers', () => {
    expect(euroLoan).toMatchObject({ currency: 'ЕУР', nominalRate: 3.3, maxAmount: 300000, maxTermMonths: 240 });
    expect(housingLoan).toMatchObject({ currency: 'ЕУР', loanType: 'Станбени', maxAmount: 400000 });
  });

  it('shows the installment right away when the amount and the term are carried', () => {
    const state = carry(euroLoan, { currency: 'ЕУР', amount: 120000, months: 240 });
    const result = appliedFor(state.calculations, euroLoan);
    expect(result?.summary.monthlyPayment.toFixed(2)).toBe('683.68');
    expect(Math.round(result?.summary.monthlyPayment ?? 0)).toBe(684);
    expect(pendingFor(state.pending, euroLoan)).toBeNull();
  });

  it('matches the standalone calculator exactly', () => {
    const state = carry(euroLoan, { currency: 'ЕУР', amount: 120000, months: 240 });
    const standalone = summarizeLoan({ principal: 120000, annualRate: 3.3, months: 240 });
    expect(appliedFor(state.calculations, euroLoan)?.summary).toEqual(standalone);
    const manual = checkCalculation(euroLoan, { amountText: '120000', monthsText: '240' });
    expect(manual.status === 'ready' ? manual.summary : null).toEqual(standalone);
  });

  it('keeps only the amount and asks for the term, without guessing it', () => {
    const state = carry(euroLoan, { currency: 'ЕУР', amount: 120000, months: null });
    expect(appliedFor(state.calculations, euroLoan)).toBeNull();
    const pending = pendingFor(state.pending, euroLoan);
    expect(pending).toEqual({ amountText: '120000', monthsText: '' });
    expect(checkCalculation(euroLoan, pending ?? { amountText: '', monthsText: '' })).toEqual({
      status: 'needsMonths',
    });
  });

  it('opens with no calculation when nothing was entered on the list', () => {
    const empty = carry(euroLoan, { currency: 'ЕУР', amount: null, months: null });
    expect(appliedFor(empty.calculations, euroLoan)).toBeNull();
    expect(pendingFor(empty.pending, euroLoan)).toBeNull();
    const termOnly = carry(euroLoan, { currency: 'ЕУР', amount: null, months: 240 });
    expect(appliedFor(termOnly.calculations, euroLoan)).toBeNull();
    expect(pendingFor(termOnly.pending, euroLoan)).toBeNull();
  });

  it('keeps an amount or term above the limits, with the error, and blocks the calculation', () => {
    const tooMuch = carry(euroLoan, { currency: 'ЕУР', amount: 350000, months: 240 });
    expect(appliedFor(tooMuch.calculations, euroLoan)).toBeNull();
    const amountInput = pendingFor(tooMuch.pending, euroLoan);
    expect(amountInput).toEqual({ amountText: '350000', monthsText: '240' });
    expect(checkCalculation(euroLoan, amountInput ?? { amountText: '', monthsText: '' })).toEqual({
      status: 'invalid',
      errors: ['amountTooHigh'],
    });
    const tooLong = carry(euroLoan, { currency: 'ЕУР', amount: 120000, months: 300 });
    expect(appliedFor(tooLong.calculations, euroLoan)).toBeNull();
    const termInput = pendingFor(tooLong.pending, euroLoan);
    expect(termInput).toEqual({ amountText: '120000', monthsText: '300' });
    expect(checkCalculation(euroLoan, termInput ?? { amountText: '', monthsText: '' })).toEqual({
      status: 'invalid',
      errors: ['termTooLong'],
    });
  });

  it('carries the calculated housing loan amount, not the property value, and subtracts only once', () => {
    const required = requiredLoan('150000', '30000');
    const amount = required.status === 'ready' ? required.amount : null;
    const state = carry(housingLoan, { currency: 'ЕУР', amount, months: 300 });
    const result = appliedFor(state.calculations, housingLoan);
    expect(result?.amount).toBe(120000);
    expect(result?.months).toBe(300);
  });

  it('carries nothing when the list currency differs from the offer currency', () => {
    const state = carry(euroLoan, { currency: 'МКД', amount: 120000, months: 240 });
    expect(appliedFor(state.calculations, euroLoan)).toBeNull();
    expect(pendingFor(state.pending, euroLoan)).toBeNull();
  });

  it('replaces an earlier calculation for the same offer and leaves other offers alone', () => {
    const first = carry(euroLoan, { currency: 'ЕУР', amount: 120000, months: 240 });
    const withHousing = carryFromList(first.calculations, first.pending, housingLoan, {
      currency: 'ЕУР',
      amount: 100000,
      months: 120,
    });
    const reopened = carryFromList(withHousing.calculations, withHousing.pending, euroLoan, {
      currency: 'ЕУР',
      amount: null,
      months: null,
    });
    expect(appliedFor(reopened.calculations, euroLoan)).toBeNull();
    expect(appliedFor(reopened.calculations, housingLoan)?.amount).toBe(100000);
  });
});

describe('carrying the list values into deposit details', () => {
  const values = { currency: 'МКД', amount: 100000, termMonths: fixedDeposit.termMonths };

  it('uses a real fixed-rate fixture deposit', () => {
    expect(fixedDeposit).toMatchObject({ currency: 'МКД', rateType: 'Фиксна', minAmount: 1000, termMonths: 1 });
  });

  it('shows the estimated interest right away when the conditions are met', () => {
    const state = carryDepositFromList({}, {}, fixedDeposit, values);
    const result = appliedDepositFor(state.applied, fixedDeposit);
    expect(result?.summary).toEqual(
      summarizeDeposit({ principal: 100000, annualRate: fixedDeposit.nominalRate ?? 0, months: 1 }),
    );
    expect(pendingDepositFor(state.pending, fixedDeposit)).toBeNull();
  });

  it('gives the CLAUDE.md reference values for a carried amount', () => {
    const reference = { ...fixedDeposit, nominalRate: 2.6, termMonths: 36, minAmount: null };
    const state = carryDepositFromList({}, {}, reference, { currency: 'МКД', amount: 100000, termMonths: 36 });
    expect(appliedDepositFor(state.applied, reference)?.summary.interest.toFixed(2)).toBe('7800.00');
  });

  it('carries the amount when no term was chosen, because the deposit has one fixed term', () => {
    const state = carryDepositFromList({}, {}, fixedDeposit, { ...values, termMonths: null });
    expect(appliedDepositFor(state.applied, fixedDeposit)?.amount).toBe(100000);
  });

  it('keeps an amount below the minimum with the error and no estimate', () => {
    const state = carryDepositFromList({}, {}, fixedDeposit, { ...values, amount: 500 });
    expect(appliedDepositFor(state.applied, fixedDeposit)).toBeNull();
    const pending = pendingDepositFor(state.pending, fixedDeposit);
    expect(pending).toBe('500');
    expect(checkDepositCalculation(fixedDeposit, pending ?? '')).toEqual({
      status: 'invalid',
      errors: ['belowMinimum'],
    });
  });

  it('carries nothing for another currency, another term, no amount or a rate that is not fixed', () => {
    const cases = [
      { offer: fixedDeposit, values: { ...values, currency: 'ЕУР' } },
      { offer: fixedDeposit, values: { ...values, termMonths: 12 } },
      { offer: fixedDeposit, values: { ...values, amount: null } },
      { offer: { ...fixedDeposit, rateType: 'Варијабилна' }, values },
    ];
    for (const { offer, values: listValues } of cases) {
      const state = carryDepositFromList({}, {}, offer, listValues);
      expect(appliedDepositFor(state.applied, offer)).toBeNull();
      expect(pendingDepositFor(state.pending, offer)).toBeNull();
    }
  });
});
