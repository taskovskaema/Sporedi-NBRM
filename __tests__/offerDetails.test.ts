import { mapBanks, mapDeposits, mapLoans } from '@/api/mappers';
import type { Deposit, Loan } from '@/api/types';
import {
  applyDepositCalculation,
  appliedDepositFor,
  checkDepositCalculation,
  clearDepositCalculation,
  depositDraftFor,
  depositKey,
  depositUnavailable,
} from '@/calculators/depositCalculation';
import { buildOfferExportTable } from '@/comparisons/offerExport';
import { summarizeDeposit } from '@/finance/deposit';
import { mk } from '@/i18n/mk';
import { bankOfferLink, httpsHost } from '@/offers/details/bankLink';
import { rateTypeQuotes } from '@/offers/details/rateTypeQuotes';

import bankFixture from './fixtures/bank.json';
import depositFixture from './fixtures/deposit.json';
import loanFixture from './fixtures/loan.json';

const loans = mapLoans(loanFixture);
const deposits = mapDeposits(depositFixture);
const banks = mapBanks(bankFixture);

function byId<Item extends { id: number }>(items: readonly Item[], id: number): Item {
  const item = items.find((entry) => entry.id === id);
  if (!item) {
    throw new Error(`Fixture row ${id} is missing`);
  }
  return item;
}

const loan = (id: number): Loan => byId(loans, id);
const deposit = (id: number): Deposit => byId(deposits, id);
const bankOf = (name: string | null) => banks.find((bank) => bank.name === name);

describe('deposit estimate', () => {
  const fixed = deposit(96119);

  it('is offered only for a fixed rate with an exact term', () => {
    expect(fixed.rateType).toBe('Фиксна');
    expect(depositUnavailable(fixed)).toBeNull();
    expect(depositUnavailable(deposit(119588))).toBe('notFixedRate');
    expect(depositUnavailable(deposit(119740))).toBe('sightDeposit');
    expect(depositUnavailable({ ...fixed, rateType: null })).toBe('rateTypeMissing');
    expect(depositUnavailable({ ...fixed, nominalRate: null })).toBe('rateMissing');
    expect(depositUnavailable({ ...fixed, termMonths: null })).toBe('termMissing');
    expect(
      depositUnavailable({ ...fixed, details: 'Промотивен депозит со антиципативна исплата на камата' }),
    ).toBe('paidInAdvance');
    expect(depositUnavailable({ ...fixed, details: 'месечна исплата на каматата' })).toBeNull();
    expect(depositUnavailable(deposit(119548))).toBe('paidInAdvance');
    expect(checkDepositCalculation(deposit(119588), '5000')).toEqual({
      status: 'unavailable',
      reason: 'notFixedRate',
    });
  });

  it('starts empty, blocks invalid amounts and amounts below the minimum', () => {
    expect(depositDraftFor({}, fixed)).toBe('');
    expect(checkDepositCalculation(fixed, '')).toEqual({ status: 'empty' });
    expect(checkDepositCalculation(fixed, 'abc')).toEqual({ status: 'invalid', errors: ['amountInvalid'] });
    expect(fixed.minAmount).toBe(100000);
    expect(checkDepositCalculation(fixed, '99999')).toEqual({ status: 'invalid', errors: ['belowMinimum'] });
  });

  it('uses the simple interest formula from CLAUDE.md', () => {
    const check = checkDepositCalculation(fixed, '100.000');
    if (check.status !== 'ready') {
      throw new Error(check.status);
    }
    expect(fixed.nominalRate).toBe(2.3);
    expect(fixed.termMonths).toBe(36);
    expect(check.summary.interest.toFixed(2)).toBe('6900.00');
    expect(check.summary.payout.toFixed(2)).toBe('106900.00');
    expect(check.summary).toEqual(summarizeDeposit({ principal: 100000, annualRate: 2.3, months: 36 }));
  });

  it('applies, discards, keeps offers apart and clears one offer', () => {
    const other = deposit(96111);
    expect(other.bankName).toBe(fixed.bankName);
    const applied = applyDepositCalculation({}, fixed, '100000');
    expect(applyDepositCalculation({}, fixed, '5')).toEqual({});
    expect(appliedDepositFor(applied, fixed)?.amount).toBe(100000);
    expect(appliedDepositFor(applied, other)).toBeNull();
    expect(depositDraftFor(applied, other)).toBe('');
    expect(appliedDepositFor(applied, { ...fixed, nominalRate: 3 })).toBeNull();
    expect(appliedDepositFor(applied, { ...fixed, currency: 'ЕУР' })).toBeNull();
    const both = applyDepositCalculation(applied, other, '2000');
    expect(Object.keys(clearDepositCalculation(both, fixed.id))).toEqual([depositKey(other.id)]);
  });

  it('adds only the same offer deposit estimate to the export', () => {
    const result = appliedDepositFor(applyDepositCalculation({}, fixed, '100000'), fixed);
    if (!result) {
      throw new Error('not applied');
    }
    const table = buildOfferExportTable(fixed, { kind: 'deposit', result }, mk);
    expect(table.rows.find(({ label }) => label === mk.grossInterest)?.cells[0]).toContain('6.900,00');
    expect(table.infoLines).toContain(mk.grossNotice);
    const other = buildOfferExportTable(deposit(96111), { kind: 'deposit', result }, mk);
    expect(other.rows.map(({ label }) => label)).not.toContain(mk.grossInterest);
  });
});

describe('bank page link', () => {
  it('accepts only HTTPS links on a domain the bank publishes in /bank', () => {
    const ttk = loan(61894);
    expect(bankOfferLink(ttk.url, bankOf(ttk.bankName))).toBe(ttk.url);
    const stopanska = loan(61866);
    expect(bankOfferLink(stopanska.url, bankOf(stopanska.bankName))).toBe(stopanska.url);
    const shortened = loan(62024);
    expect(httpsHost(shortened.url)).toBe('shorturl.at');
    expect(bankOfferLink(shortened.url, bankOf(shortened.bankName))).toBeNull();
  });

  it('rejects plain HTTP, other domains, missing links and unknown banks', () => {
    const bank = bankOf('ТТК Банка АД Скопје');
    expect(bankOfferLink('http://ttk.com.mk/page', bank)).toBeNull();
    expect(bankOfferLink('https://ttk.com.mk.example.org/page', bank)).toBeNull();
    expect(bankOfferLink('https://user@evil.org/ttk.com.mk', bank)).toBeNull();
    expect(bankOfferLink(null, bank)).toBeNull();
    expect(bankOfferLink('https://www.ttk.com.mk/page', undefined)).toBeNull();
    expect(bankOfferLink('https://www.ttk.com.mk/page', bank)).toBe('https://www.ttk.com.mk/page');
  });
});

describe('interest type note', () => {
  it('quotes the sentence that states the fixed period, literally', () => {
    const ttk = loan(61894);
    expect(rateTypeQuotes(ttk)).toEqual([ttk.details]);
  });

  it('shows nothing when the data does not state a fixed period', () => {
    expect(rateTypeQuotes(loan(61866))).toEqual([]);
    expect(rateTypeQuotes(loan(61986))).toEqual([]);
    expect(rateTypeQuotes({ ...loan(61894), details: null })).toEqual([]);
  });
});
