import { mapDeposits, mapLoans } from '@/api/mappers';
import type { Loan, Offer } from '@/api/types';
import { mk } from '@/i18n/mk';
import { parseSaved, toggleSaved, type SavedOffer } from '@/saved/saved';
import {
  countSavedFilters,
  emptySavedFilters,
  filterSaved,
  resolveSaved,
  rowBank,
  rowCategory,
  savedBankOptions,
  savedCategoryOptions,
  sortSaved,
} from '@/saved/savedList';

import depositFixture from './fixtures/deposit.json';
import loanFixture from './fixtures/loan.json';

const loans = mapLoans(loanFixture);
const deposits = mapDeposits(depositFixture);
const offers: Offer[] = [...loans, ...deposits];

const pick = <Item extends Offer>(items: readonly Item[], test: (item: Item) => boolean): Item => {
  const item = items.find(test);
  if (!item) throw new Error('fixture has no matching offer');
  return item;
};

const cheapLoan = pick(loans, (loan) => loan.totalCostRate !== null && loan.totalCostRate < 3);
const dearLoan = pick(
  loans,
  (loan) => loan.totalCostRate !== null && loan.totalCostRate > 6 && loan.bankName !== cheapLoan.bankName,
);
const deposit = pick(deposits, (item) => !item.isSightDeposit && item.nominalRate !== null);

function saveAll(items: readonly Offer[]): readonly SavedOffer[] {
  return items.reduce<readonly SavedOffer[]>(
    (saved, item, index) => toggleSaved(saved, item, new Date(Date.UTC(2026, 11, 1 + index))),
    [],
  );
}

const saved = saveAll([cheapLoan, dearLoan, deposit]);

describe('saved offers list', () => {
  it('stores the moment of saving and keeps it through storage', () => {
    expect(saved.map(({ savedAt }) => savedAt)).toEqual([
      '2026-12-01T00:00:00.000Z',
      '2026-12-02T00:00:00.000Z',
      '2026-12-03T00:00:00.000Z',
    ]);
    expect(parseSaved(JSON.stringify(saved))).toEqual(saved);
    const withoutDate = saved.map(({ kind, id, identity, content }) => ({ kind, id, identity, content }));
    expect(parseSaved(JSON.stringify(withoutDate))).toEqual(withoutDate);
  });

  it('takes every number from the current offers, not from the stored copy', () => {
    const changed: Loan = { ...cheapLoan, totalCostRate: 9.99, timestamp: '2026-12-18T10:00:00' };
    const rows = resolveSaved(saved, [changed, dearLoan, deposit]);
    expect(rows[0]?.offer).toBe(changed);
    const current = rows[0]?.offer;
    expect(current?.kind === 'loan' ? current.totalCostRate : null).toBe(9.99);
  });

  it('marks an offer that is no longer published and still names its bank and category', () => {
    const rows = resolveSaved(saved, [dearLoan, deposit]);
    const gone = rows[0];
    expect(gone?.offer).toBeNull();
    if (!gone) throw new Error('missing row');
    expect(rowBank(gone)).toBe(cheapLoan.bankName);
    expect(rowCategory(gone, mk)).toBe(cheapLoan.loanType);
    expect(sortSaved(rows, { key: 'totalCostRate', direction: 'asc' }).at(-1)).toBe(gone);
    expect(sortSaved(rows, { key: 'savedAt', direction: 'desc' }).at(-1)).toBe(gone);
  });

  it('filters by kind, category and bank', () => {
    const rows = resolveSaved(saved, offers);
    expect(filterSaved(rows, { ...emptySavedFilters, kind: 'deposit' }, mk).map(({ offer }) => offer)).toEqual([
      deposit,
    ]);
    expect(
      filterSaved(rows, { ...emptySavedFilters, banks: [dearLoan.bankName ?? ''] }, mk).map(({ offer }) => offer),
    ).toContain(dearLoan);
    expect(
      filterSaved(rows, { ...emptySavedFilters, categories: [mk.termDeposit] }, mk).map(({ offer }) => offer),
    ).toEqual([deposit]);
    expect(countSavedFilters({ kind: 'loan', categories: ['a'], banks: ['b', 'c'] })).toBe(4);
  });

  it('offers only the banks and categories that have saved offers', () => {
    const rows = resolveSaved(saved, offers);
    const banks = savedBankOptions(rows);
    expect(banks).toEqual(
      [...new Set([cheapLoan.bankName, dearLoan.bankName, deposit.bankName])].filter(Boolean).sort(),
    );
    expect(savedCategoryOptions(rows, 'deposit', mk)).toEqual([mk.termDeposit]);
    expect(savedCategoryOptions(rows, 'loan', mk)).toEqual(
      [...new Set([cheapLoan.loanType, dearLoan.loanType])].sort(),
    );
  });

  it('sorts by СКТ, nominal rate, amount and date saved', () => {
    const rows = resolveSaved(saved, offers);
    const order = (key: 'totalCostRate' | 'nominalRate' | 'amount' | 'savedAt', direction: 'asc' | 'desc') =>
      sortSaved(rows, { key, direction }).map(({ offer }) => offer);
    expect(order('totalCostRate', 'asc')).toEqual([cheapLoan, dearLoan, deposit]);
    expect(order('totalCostRate', 'desc')).toEqual([dearLoan, cheapLoan, deposit]);
    expect(order('savedAt', 'desc')).toEqual([deposit, dearLoan, cheapLoan]);
    const byRate = [cheapLoan, dearLoan, deposit]
      .slice()
      .sort((first, second) => (first.nominalRate ?? 0) - (second.nominalRate ?? 0));
    expect(order('nominalRate', 'asc')).toEqual(byRate);
    const amountOf = (item: Offer) => (item.kind === 'loan' ? item.maxAmount : item.minAmount) ?? 0;
    const byAmount = [cheapLoan, dearLoan, deposit].slice().sort((first, second) => amountOf(first) - amountOf(second));
    expect(order('amount', 'asc')).toEqual(byAmount);
  });
});
