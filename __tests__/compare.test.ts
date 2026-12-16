import { mapDeposits, mapLoans } from '@/api/mappers';
import type { Loan } from '@/api/types';
import {
  depositFactRows,
  depositResultRows,
  loanFactRows,
  loanResultRows,
  lowestFlags,
} from '@/compare/compareRows';
import {
  isCompared,
  parseSelection,
  resolveCompared,
  toComparedOffer,
  toggleCompared,
} from '@/compare/selection';
import { summarizeDeposit } from '@/finance/deposit';
import { summarizeLoan } from '@/finance/loan';
import { formatMoney } from '@/format/format';
import { mk } from '@/i18n/mk';

import depositFixture from './fixtures/deposit.json';
import loanFixture from './fixtures/loan.json';

const loans = mapLoans(loanFixture);
const deposits = mapDeposits(depositFixture);
const denarLoans = loans.filter(
  ({ currency, maxAmount, maxTermMonths, nominalRate }) =>
    currency === 'МКД' && (maxAmount ?? 0) >= 100000 && (maxTermMonths ?? 0) >= 12 && nominalRate,
);
const euroLoan = loans.find(({ currency }) => currency === 'ЕУР') as Loan;

describe('selection', () => {
  it('adds up to three offers of one kind and removes them again', () => {
    let selection = toggleCompared([], denarLoans[0]!).selection;
    selection = toggleCompared(selection, denarLoans[1]!).selection;
    expect(toggleCompared(selection, deposits[0]!).outcome).toBe('otherKind');
    selection = toggleCompared(selection, denarLoans[2]!).selection;
    expect(selection).toHaveLength(3);
    expect(toggleCompared(selection, denarLoans[3]!)).toEqual({ selection, outcome: 'full' });
    const removed = toggleCompared(selection, denarLoans[1]!);
    expect(removed.outcome).toBe('removed');
    expect(removed.selection.map(({ id }) => id)).toEqual([denarLoans[0]!.id, denarLoans[2]!.id]);
  });

  it('survives storage and ignores damaged values', () => {
    const selection = [toComparedOffer(denarLoans[0]!)];
    expect(parseSelection(JSON.stringify(selection))).toEqual(selection);
    expect(parseSelection('{broken')).toEqual([]);
    expect(parseSelection(null)).toEqual([]);
    expect(parseSelection('[{"id":1}]')).toEqual([]);
  });

  it('finds the same offer after its id changes', () => {
    const offer = denarLoans[0]!;
    const entry = toComparedOffer(offer);
    const renumbered = loans.map((loan) => ({ ...loan, id: loan.id + 100000 }));
    expect(resolveCompared([entry], renumbered)[0]?.offer?.id).toBe(offer.id + 100000);
    expect(isCompared([entry], { ...offer, id: offer.id + 100000 })).toBe(true);
  });

  it('never shows another bank offer that reuses the id', () => {
    const entry = toComparedOffer(denarLoans[0]!);
    const reused = { ...denarLoans[0]!, bankName: 'x', details: 'x' };
    expect(resolveCompared([entry], [reused])[0]?.offer).toBeNull();
  });
});

describe('comparison rows', () => {
  it('marks only differing lowest values', () => {
    expect(lowestFlags([3, 1, 1])).toEqual([false, true, true]);
    expect(lowestFlags([2, 2])).toEqual([false, false]);
    expect(lowestFlags([null, 2, 4])).toEqual([false, true, false]);
    expect(lowestFlags([null, null])).toEqual([false, false]);
  });

  it('uses the loan formulas for every column', () => {
    const chosen = denarLoans.slice(0, 3);
    const rows = loanResultRows(chosen, { amount: 100000, months: 12 }, mk);
    chosen.forEach((loan, index) => {
      const summary = summarizeLoan({
        principal: 100000,
        annualRate: loan.nominalRate ?? 0,
        months: 12,
      });
      expect(rows.map(({ cells }) => cells[index]?.text)).toEqual([
        formatMoney(summary?.monthlyPayment ?? null, 'МКД', mk),
        formatMoney(summary?.totalPaid ?? null, 'МКД', mk),
        formatMoney(summary?.totalInterest ?? null, 'МКД', mk),
      ]);
    });
  });

  it('does not rank amounts across currencies', () => {
    const mixed = [denarLoans[0]!, euroLoan];
    const amountRow = loanFactRows(mixed, mk).find(({ label }) => label === 'Најголем износ');
    expect(amountRow?.cells.some(({ isLowest }) => isLowest)).toBe(false);
    const results = loanResultRows(mixed, { amount: 1000, months: 12 }, mk);
    expect(results.flatMap(({ cells }) => cells).some(({ isLowest }) => isLowest)).toBe(false);
  });

  it('explains why a value is not calculated', () => {
    const loan = denarLoans[0]!;
    const aboveAmount = loanResultRows([loan], { amount: (loan.maxAmount ?? 0) + 1, months: 12 }, mk);
    expect(aboveAmount[0]?.cells[0]?.text).toBe('Над најголемиот износ');
    const aboveTerm = loanResultRows([loan], {
      amount: 100000,
      months: (loan.maxTermMonths ?? 0) + 1,
    }, mk);
    expect(aboveTerm[0]?.cells[0]?.text).toBe('Над максималниот рок');
  });

  it('calculates deposits only for their own term', () => {
    const deposit = deposits.find(
      ({ termMonths, nominalRate, minAmount }) =>
        termMonths === 12 && nominalRate && (minAmount ?? 0) <= 100000,
    )!;
    const expected = summarizeDeposit({
      principal: 100000,
      annualRate: deposit.nominalRate ?? 0,
      months: 12,
    });
    const matching = depositResultRows([deposit], { amount: 100000, months: 12 }, mk);
    expect(matching[0]?.cells[0]?.text).toBe(
      formatMoney(expected?.interest ?? null, deposit.currency, mk),
    );
    const other = depositResultRows([deposit], { amount: 100000, months: 24 }, mk);
    expect(other[0]?.cells[0]?.text).toBe('Важи само за 12 месеци');
    expect(depositFactRows([deposit], mk)).toHaveLength(6);
  });

  it('shows no results before amount and term are entered', () => {
    expect(loanResultRows(denarLoans.slice(0, 2), { amount: null, months: 12 }, mk)).toEqual([]);
  });
});
