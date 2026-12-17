import { publishedRateTypes } from '@/api/rateTypes';
import type { Loan } from '@/api/types';
import { summarizeLoan, type LoanSummary } from '@/finance/loan';
import { parseAmount, parseMonths } from '@/format/parseInput';

export type CalculationInput = { amountText: string; monthsText: string };

export const emptyInput: CalculationInput = { amountText: '', monthsText: '' };

export type CalculationError =
  | 'amountInvalid'
  | 'monthsInvalid'
  | 'amountTooHigh'
  | 'termTooLong'
  | 'rateMissing';

export type CalculationCheck =
  | { status: 'empty' }
  | { status: 'needsMonths' }
  | { status: 'needsAmount' }
  | { status: 'invalid'; errors: CalculationError[] }
  | {
      status: 'ready';
      offerId: number;
      currency: string | null;
      annualRate: number;
      amount: number;
      months: number;
      summary: LoanSummary;
    };

export type CalculationOffer = Pick<
  Loan,
  'id' | 'currency' | 'nominalRate' | 'maxAmount' | 'maxTermMonths' | 'rateType'
>;

export function checkCalculation(offer: CalculationOffer, input: CalculationInput): CalculationCheck {
  const amountText = input.amountText.trim();
  const monthsText = input.monthsText.trim();
  const amount = amountText === '' ? null : parseAmount(amountText);
  const months = monthsText === '' ? null : parseMonths(monthsText);
  const errors: CalculationError[] = [];
  if (offer.nominalRate === null) {
    errors.push('rateMissing');
  }
  if (amountText !== '' && amount === null) {
    errors.push('amountInvalid');
  }
  if (monthsText !== '' && months === null) {
    errors.push('monthsInvalid');
  }
  if (amount !== null && offer.maxAmount !== null && amount > offer.maxAmount) {
    errors.push('amountTooHigh');
  }
  if (months !== null && offer.maxTermMonths !== null && months > offer.maxTermMonths) {
    errors.push('termTooLong');
  }
  if (errors.length > 0) {
    return { status: 'invalid', errors };
  }
  if (amountText === '' && monthsText === '') {
    return { status: 'empty' };
  }
  if (amount === null) {
    return { status: 'needsAmount' };
  }
  if (months === null || offer.nominalRate === null) {
    return { status: 'needsMonths' };
  }
  const summary = summarizeLoan({ principal: amount, annualRate: offer.nominalRate, months });
  if (summary === null) {
    return { status: 'invalid', errors: ['amountInvalid'] };
  }
  return {
    status: 'ready',
    offerId: offer.id,
    currency: offer.currency,
    annualRate: offer.nominalRate,
    amount,
    months,
    summary,
  };
}

export const isIndicative = (offer: Pick<Loan, 'rateType'>): boolean =>
  offer.rateType === publishedRateTypes.variable || offer.rateType === publishedRateTypes.combined;

export type AppliedCalculation = {
  offerId: number;
  currency: string | null;
  annualRate: number;
  input: CalculationInput;
};

export type AppliedCalculations = Readonly<Record<string, AppliedCalculation>>;

export const calculationKey = (offerId: number): string => `loan:${offerId}`;

export function applyCalculation(
  calculations: AppliedCalculations,
  offer: CalculationOffer,
  input: CalculationInput,
): AppliedCalculations {
  const check = checkCalculation(offer, input);
  if (check.status !== 'ready' || check.offerId !== offer.id || check.currency !== offer.currency) {
    return calculations;
  }
  return {
    ...calculations,
    [calculationKey(offer.id)]: {
      offerId: offer.id,
      currency: offer.currency,
      annualRate: check.annualRate,
      input: { amountText: input.amountText.trim(), monthsText: input.monthsText.trim() },
    },
  };
}

export function clearCalculation(calculations: AppliedCalculations, offerId: number): AppliedCalculations {
  const key = calculationKey(offerId);
  if (!(key in calculations)) {
    return calculations;
  }
  return Object.fromEntries(Object.entries(calculations).filter(([entry]) => entry !== key));
}

export function appliedFor(
  calculations: AppliedCalculations,
  offer: CalculationOffer,
): Extract<CalculationCheck, { status: 'ready' }> | null {
  const applied = calculations[calculationKey(offer.id)];
  if (
    !applied ||
    applied.offerId !== offer.id ||
    applied.currency !== offer.currency ||
    applied.annualRate !== offer.nominalRate
  ) {
    return null;
  }
  const check = checkCalculation(offer, applied.input);
  return check.status === 'ready' ? check : null;
}

export const draftFor = (calculations: AppliedCalculations, offer: CalculationOffer): CalculationInput =>
  appliedFor(calculations, offer) ? (calculations[calculationKey(offer.id)]?.input ?? emptyInput) : emptyInput;

export type ListValues = { currency: string; amount: number | null; months: number | null };

export type PendingInputs = Readonly<Record<string, CalculationInput>>;

export function carriedInput(offer: CalculationOffer, values: ListValues): CalculationInput {
  if (values.amount === null || offer.currency === null || values.currency !== offer.currency) {
    return emptyInput;
  }
  return {
    amountText: String(values.amount),
    monthsText: values.months === null ? '' : String(values.months),
  };
}

const withoutKey = <Value>(record: Readonly<Record<string, Value>>, key: string): Readonly<Record<string, Value>> =>
  key in record ? Object.fromEntries(Object.entries(record).filter(([entry]) => entry !== key)) : record;

export function carryFromList(
  calculations: AppliedCalculations,
  pending: PendingInputs,
  offer: CalculationOffer,
  values: ListValues,
): { calculations: AppliedCalculations; pending: PendingInputs } {
  const key = calculationKey(offer.id);
  const input = carriedInput(offer, values);
  const cleared = clearCalculation(calculations, offer.id);
  const rest = withoutKey(pending, key);
  const check = checkCalculation(offer, input);
  if (check.status === 'ready') {
    return { calculations: applyCalculation(cleared, offer, input), pending: rest };
  }
  if (check.status === 'empty') {
    return { calculations: cleared, pending: rest };
  }
  return { calculations: cleared, pending: { ...rest, [key]: input } };
}

export const pendingFor = (pending: PendingInputs, offer: CalculationOffer): CalculationInput | null =>
  pending[calculationKey(offer.id)] ?? null;

export const dropPending = (pending: PendingInputs, offerId: number): PendingInputs =>
  withoutKey(pending, calculationKey(offerId));
