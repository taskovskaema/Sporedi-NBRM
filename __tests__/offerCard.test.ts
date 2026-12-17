import { mapBanks, mapDeposits, mapLoans } from '@/api/mappers';
import type { Deposit, Loan } from '@/api/types';
import { en } from '@/i18n/en';
import { mk } from '@/i18n/mk';
import { bankLogoOf } from '@/offers/bankLogos';
import { cardFacts, cardFooter, cardTitle } from '@/offers/labels';

import bankFixture from './fixtures/bank.json';
import depositFixture from './fixtures/deposit.json';
import loanFixture from './fixtures/loan.json';

const loans = mapLoans(loanFixture);
const deposits = mapDeposits(depositFixture);
const banks = mapBanks(bankFixture);

const firstLoan = (): Loan => {
  const loan = loans.find((item) => item.totalCostRate !== null && item.maxAmount !== null);
  if (!loan) throw new Error('fixture has no complete loan');
  return loan;
};

const firstDeposit = (isSight: boolean): Deposit => {
  const deposit = deposits.find((item) => item.isSightDeposit === isSight);
  if (!deposit) throw new Error('fixture has no matching deposit');
  return deposit;
};

describe('offer card content', () => {
  it('shows СКТ, nominal rate and maximum amount for loans', () => {
    const loan = firstLoan();
    const raw = loanFixture.data.find(({ loanId }) => loanId === loan.id);
    expect(cardTitle(loan, mk)).toBe(raw?.loanTypeDescription);
    expect(cardFacts(loan, mk).map(({ label }) => label)).toEqual([
      'Стапка на вкупни трошоци (СКТ)',
      'Номинална каматна стапка',
      'Најголем износ',
    ]);
    expect(cardFacts(loan, mk)[0]?.value).toContain(String(raw?.totalCostRate).replace('.', ','));
  });

  it('shows no СКТ for deposits and names the deposit kind with its currency', () => {
    const term = firstDeposit(false);
    const sight = firstDeposit(true);
    expect(cardTitle(term, mk)).toBe(`Орочен депозит · ${term.currency}`);
    expect(cardTitle(sight, mk)).toBe(`Депозит по видување · ${sight.currency}`);
    expect(cardFacts(term, mk).map(({ label }) => label)).toEqual([
      'Номинална каматна стапка',
      'Рок',
      'Минимален износ',
    ]);
    expect(cardFacts(sight, mk)[1]?.value).toBe('По видување');
    expect(cardFacts(term, en).map(({ label }) => label)).not.toContain(en.totalCostRate);
  });

  it('shows the rate type chip and the maximum term for loans', () => {
    const loan = firstLoan();
    const footer = cardFooter(loan, mk);
    expect(footer.rateType).toBe(`${loan.rateType} камата`);
    expect(footer.isFixed).toBe(loan.rateType === 'Фиксна');
    expect(footer.detail).toBe(`До ${mk.months(loan.maxTermMonths ?? 0)}`);
    expect(cardFooter({ ...loan, rateType: 'Фиксна' }, mk).isFixed).toBe(true);
    expect(cardFooter({ ...loan, rateType: 'Варијабилна' }, mk).isFixed).toBe(false);
  });

  it('shows the data date in the deposit footer and keeps the published rate type in English', () => {
    const deposit = firstDeposit(false);
    const [year, month, day] = (deposit.timestamp ?? '').slice(0, 10).split('-');
    expect(cardFooter(deposit, mk).detail).toBe(`Податоци од ${day}.${month}.${year}`);
    expect(cardFooter(deposit, en).rateType).toBe(deposit.rateType);
  });

  it('shows "Нема податок" for missing values and keeps the offer', () => {
    const loan: Loan = {
      ...firstLoan(),
      totalCostRate: null,
      maxAmount: null,
      rateType: null,
      timestamp: null,
      maxTermMonths: null,
    };
    const values = cardFacts(loan, mk).map(({ value }) => value);
    expect(values[0]).toBe(mk.noData);
    expect(values[2]).toBe(mk.noData);
    expect(cardFooter(loan, mk)).toEqual({
      rateType: `${mk.rateType}: ${mk.noData}`,
      isFixed: false,
      detail: `${mk.maxTerm}: ${mk.noData}`,
    });
    expect(cardFooter({ ...loan, maxTermMonths: 0 }, mk).detail).toBe(`${mk.maxTerm}: ${mk.noData}`);
  });
});

describe('bank logos', () => {
  it('maps logos by bank id and falls back when there is none', () => {
    const withLogo = banks.filter(({ id }) => bankLogoOf(id) !== null).map(({ id }) => id);
    expect(withLogo).toEqual([1, 2, 3, 22, 23, 26, 32, 34, 35, 40, 43, 44, 45]);
    expect(bankLogoOf(42)).toBeNull();
    expect(bankLogoOf(undefined)).toBeNull();
    expect(bankLogoOf(999)).toBeNull();
  });
});
