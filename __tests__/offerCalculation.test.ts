import { mapLoans } from '@/api/mappers';
import type { Loan } from '@/api/types';
import {
  applyCalculation,
  appliedFor,
  calculationKey,
  checkCalculation,
  clearCalculation,
  draftFor,
  emptyInput,
  isIndicative,
  type AppliedCalculations,
} from '@/calculators/offerCalculation';
import { buildOfferExportTable } from '@/comparisons/offerExport';
import { toHtml } from '@/comparisons/exportTable';
import { summarizeLoan } from '@/finance/loan';
import { mk } from '@/i18n/mk';

import loanFixture from './fixtures/loan.json';

const loans = mapLoans(loanFixture);

function loanById(id: number): Loan {
  const loan = loans.find((item) => item.id === id);
  if (!loan) {
    throw new Error(`Fixture loan ${id} is missing`);
  }
  return loan;
}

const input = (amountText: string, monthsText: string) => ({ amountText, monthsText });

describe('offer calculator inputs', () => {
  const offer = loanById(61866);

  it('starts empty and never pre-fills from the offer limits', () => {
    expect(draftFor({}, offer)).toEqual(emptyInput);
    expect(checkCalculation(offer, emptyInput)).toEqual({ status: 'empty' });
  });

  it('keeps a single field and asks for the other one', () => {
    expect(checkCalculation(offer, input('300000', ''))).toEqual({ status: 'needsMonths' });
    expect(checkCalculation(offer, input('', '84'))).toEqual({ status: 'needsAmount' });
  });

  it('blocks non-numeric and zero amounts and terms', () => {
    expect(checkCalculation(offer, input('abc', '84'))).toEqual({ status: 'invalid', errors: ['amountInvalid'] });
    expect(checkCalculation(offer, input('0', '84'))).toEqual({ status: 'invalid', errors: ['amountInvalid'] });
    expect(checkCalculation(offer, input('1000', '12,5'))).toEqual({ status: 'invalid', errors: ['monthsInvalid'] });
    expect(checkCalculation(offer, input('1000', '0'))).toEqual({ status: 'invalid', errors: ['monthsInvalid'] });
  });

  it('blocks an amount above the offer maximum amount', () => {
    expect(offer.maxAmount).toBe(300000);
    expect(checkCalculation(offer, input('300000,01', '84'))).toEqual({
      status: 'invalid',
      errors: ['amountTooHigh'],
    });
    expect(checkCalculation(offer, input('300.000', '84')).status).toBe('ready');
  });

  it('blocks a term above the offer maximum term', () => {
    expect(offer.maxTermMonths).toBe(84);
    expect(checkCalculation(offer, input('1000', '85'))).toEqual({ status: 'invalid', errors: ['termTooLong'] });
    expect(checkCalculation(offer, input('400000', '85'))).toEqual({
      status: 'invalid',
      errors: ['amountTooHigh', 'termTooLong'],
    });
  });

  it('blocks a calculation when the offer has no nominal rate', () => {
    const noRate: Loan = { ...offer, nominalRate: null };
    expect(checkCalculation(noRate, input('1000', '12'))).toEqual({ status: 'invalid', errors: ['rateMissing'] });
  });
});

describe('offer calculator results', () => {
  it.each([
    [61866, '300000', '84', '4311.01', '362125.07', '62125.07'],
    [61867, '1500000', '120', '16278.94', '1953473.00', '453473.00'],
  ])('offer %i matches the reference values', (id, amount, months, payment, total, interest) => {
    const check = checkCalculation(loanById(id), input(amount, months));
    if (check.status !== 'ready') {
      throw new Error(check.status);
    }
    expect(check.summary.monthlyPayment.toFixed(2)).toBe(payment);
    expect(check.summary.totalPaid.toFixed(2)).toBe(total);
    expect(check.summary.totalInterest.toFixed(2)).toBe(interest);
  });

  it('uses the same function as the standalone calculator', () => {
    const offer = loanById(61894);
    const check = checkCalculation(offer, input('120000', '240'));
    expect(check.status === 'ready' && check.summary).toEqual(
      summarizeLoan({ principal: 120000, annualRate: 3.3, months: 240 }),
    );
  });

  it('gives about 684 EUR for 120.000 EUR over 240 months at 3.30 %', () => {
    const offer = loanById(61894);
    expect(offer.nominalRate).toBe(3.3);
    expect(offer.currency).toBe('ЕУР');
    const check = checkCalculation(offer, input('120.000', '240'));
    if (check.status !== 'ready') {
      throw new Error(check.status);
    }
    expect(check.summary.monthlyPayment.toFixed(2)).toBe('683.68');
    expect(Math.round(check.summary.monthlyPayment)).toBe(684);
    expect(isIndicative(offer)).toBe(true);
  });

  it('accepts a 0 % nominal rate', () => {
    const offer = loanById(61986);
    expect(offer.nominalRate).toBe(0);
    const check = checkCalculation(offer, input('4000', '48'));
    if (check.status !== 'ready') {
      throw new Error(check.status);
    }
    expect(check.summary.monthlyPayment.toFixed(2)).toBe('83.33');
    expect(check.summary.totalInterest.toFixed(2)).toBe('0.00');
    expect(isIndicative(offer)).toBe(false);
  });

  it('labels only variable and combined rates as indicative', () => {
    expect(isIndicative(loanById(61870))).toBe(true);
    expect(isIndicative(loanById(61866))).toBe(true);
    expect(isIndicative(loanById(61877))).toBe(false);
    expect(isIndicative({ rateType: null })).toBe(false);
  });
});

describe('applying and discarding', () => {
  const first = loanById(61866);
  const second = loanById(61867);

  it('discards an unapplied draft when going back', () => {
    const applied: AppliedCalculations = {};
    const draft = input('100000', '60');
    expect(checkCalculation(first, draft).status).toBe('ready');
    expect(appliedFor(applied, first)).toBeNull();
    expect(draftFor(applied, first)).toEqual(emptyInput);
  });

  it('keeps an earlier applied result when a later draft is discarded', () => {
    const applied = applyCalculation({}, first, input('100000', '60'));
    const later = input('200000', '84');
    expect(checkCalculation(first, later).status).toBe('ready');
    expect(appliedFor(applied, first)?.amount).toBe(100000);
    expect(draftFor(applied, first)).toEqual(input('100000', '60'));
  });

  it('does not apply an invalid or incomplete calculation', () => {
    expect(applyCalculation({}, first, input('100000', ''))).toEqual({});
    expect(applyCalculation({}, first, input('999999', '60'))).toEqual({});
  });

  it('never carries numbers between two offers of the same bank and type', () => {
    expect(first.bankName).toBe(second.bankName);
    expect(first.loanType).toBe(second.loanType);
    const applied = applyCalculation({}, first, input('100000', '60'));
    expect(appliedFor(applied, first)?.summary.monthlyPayment.toFixed(2)).toBe('1910.12');
    expect(appliedFor(applied, second)).toBeNull();
    expect(draftFor(applied, second)).toEqual(emptyInput);
    const both = applyCalculation(applied, second, input('1000000', '120'));
    expect(appliedFor(both, first)?.amount).toBe(100000);
    expect(appliedFor(both, second)?.amount).toBe(1000000);
  });

  it('drops an applied result when the offer currency or rate changes', () => {
    const applied = applyCalculation({}, first, input('100000', '60'));
    expect(appliedFor(applied, { ...first, currency: 'ЕУР' })).toBeNull();
    expect(appliedFor(applied, { ...first, nominalRate: 6 })).toBeNull();
  });

  it('clears only the chosen offer', () => {
    const applied = applyCalculation(applyCalculation({}, first, input('100000', '60')), second, input('1000', '12'));
    const cleared = clearCalculation(applied, first.id);
    expect(appliedFor(cleared, first)).toBeNull();
    expect(appliedFor(cleared, second)?.amount).toBe(1000);
    expect(Object.keys(cleared)).toEqual([calculationKey(second.id)]);
  });
});

describe('single offer export', () => {
  const offer = loanById(61894);

  it('lists the offer details without a calculation', () => {
    const table = buildOfferExportTable(offer, null, mk, new Date(2026, 11, 17, 10, 0));
    expect(table.header).toEqual([mk.exportField, `${offer.bankName} – ${offer.loanType}`]);
    expect(table.rows.map(({ label }) => label)).not.toContain(mk.monthlyPayment);
    expect(table.rows.find(({ label }) => label === mk.nominalRate)?.cells).toEqual(['3,30 %']);
    expect(table.rows.find(({ label }) => label === mk.offerPage)?.cells).toEqual([offer.url ?? mk.noData]);
  });

  it('adds the applied calculation of the same offer only', () => {
    const result = appliedFor(applyCalculation({}, offer, input('120000', '240')), offer);
    if (!result) {
      throw new Error('not applied');
    }
    const check = { kind: 'loan' as const, result };
    const table = buildOfferExportTable(offer, check, mk);
    expect(table.rows.find(({ label }) => label === mk.initialPayment)?.cells[0]).toContain('683,68');
    expect(table.infoLines).toContain(mk.indicativeNotice);
    const other = buildOfferExportTable(loanById(61888), check, mk);
    expect(other.rows.map(({ label }) => label)).not.toContain(mk.initialPayment);
    expect(toHtml(table, mk)).toContain('Почетна месечна рата');
  });
});
