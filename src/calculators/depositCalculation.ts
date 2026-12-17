import { publishedRateTypes } from '@/api/rateTypes';
import type { Deposit } from '@/api/types';
import { summarizeDeposit, type DepositSummary } from '@/finance/deposit';
import { parseAmount } from '@/format/parseInput';
import { findSentences } from '@/text/sentences';

export type DepositUnavailable =
  | 'sightDeposit'
  | 'rateTypeMissing'
  | 'notFixedRate'
  | 'rateMissing'
  | 'termMissing'
  | 'paidInAdvance';

export type DepositError = 'amountInvalid' | 'belowMinimum';

export type DepositCalculationOffer = Pick<
  Deposit,
  'id' | 'currency' | 'nominalRate' | 'termMonths' | 'minAmount' | 'rateType' | 'isSightDeposit' | 'details'
>;

const PAID_IN_ADVANCE = /антиципатив/i;

export const paidInAdvanceQuotes = (offer: Pick<Deposit, 'details'>): string[] =>
  findSentences(offer.details, PAID_IN_ADVANCE);

export type DepositCheck =
  | { status: 'empty' }
  | { status: 'unavailable'; reason: DepositUnavailable }
  | { status: 'invalid'; errors: DepositError[] }
  | {
      status: 'ready';
      offerId: number;
      currency: string | null;
      annualRate: number;
      months: number;
      amount: number;
      summary: DepositSummary;
    };

export function depositUnavailable(offer: DepositCalculationOffer): DepositUnavailable | null {
  if (offer.isSightDeposit) {
    return 'sightDeposit';
  }
  if (offer.rateType === null) {
    return 'rateTypeMissing';
  }
  if (offer.rateType !== publishedRateTypes.fixed) {
    return 'notFixedRate';
  }
  if (offer.nominalRate === null) {
    return 'rateMissing';
  }
  if (offer.termMonths === null || offer.termMonths < 1) {
    return 'termMissing';
  }
  if (paidInAdvanceQuotes(offer).length > 0) {
    return 'paidInAdvance';
  }
  return null;
}

export function checkDepositCalculation(offer: DepositCalculationOffer, amountText: string): DepositCheck {
  const reason = depositUnavailable(offer);
  if (reason !== null || offer.nominalRate === null || offer.termMonths === null) {
    return { status: 'unavailable', reason: reason ?? 'rateMissing' };
  }
  const text = amountText.trim();
  if (text === '') {
    return { status: 'empty' };
  }
  const amount = parseAmount(text);
  if (amount === null) {
    return { status: 'invalid', errors: ['amountInvalid'] };
  }
  if (offer.minAmount !== null && amount < offer.minAmount) {
    return { status: 'invalid', errors: ['belowMinimum'] };
  }
  const summary = summarizeDeposit({ principal: amount, annualRate: offer.nominalRate, months: offer.termMonths });
  if (summary === null) {
    return { status: 'invalid', errors: ['amountInvalid'] };
  }
  return {
    status: 'ready',
    offerId: offer.id,
    currency: offer.currency,
    annualRate: offer.nominalRate,
    months: offer.termMonths,
    amount,
    summary,
  };
}

export type AppliedDeposit = {
  offerId: number;
  currency: string | null;
  annualRate: number;
  months: number;
  amountText: string;
};

export type AppliedDeposits = Readonly<Record<string, AppliedDeposit>>;

export const depositKey = (offerId: number): string => `deposit:${offerId}`;

export function applyDepositCalculation(
  applied: AppliedDeposits,
  offer: DepositCalculationOffer,
  amountText: string,
): AppliedDeposits {
  const check = checkDepositCalculation(offer, amountText);
  if (check.status !== 'ready' || check.offerId !== offer.id || check.currency !== offer.currency) {
    return applied;
  }
  return {
    ...applied,
    [depositKey(offer.id)]: {
      offerId: offer.id,
      currency: offer.currency,
      annualRate: check.annualRate,
      months: check.months,
      amountText: amountText.trim(),
    },
  };
}

export function clearDepositCalculation(applied: AppliedDeposits, offerId: number): AppliedDeposits {
  const key = depositKey(offerId);
  if (!(key in applied)) {
    return applied;
  }
  return Object.fromEntries(Object.entries(applied).filter(([entry]) => entry !== key));
}

export function appliedDepositFor(
  applied: AppliedDeposits,
  offer: DepositCalculationOffer,
): Extract<DepositCheck, { status: 'ready' }> | null {
  const entry = applied[depositKey(offer.id)];
  if (
    !entry ||
    entry.offerId !== offer.id ||
    entry.currency !== offer.currency ||
    entry.annualRate !== offer.nominalRate ||
    entry.months !== offer.termMonths
  ) {
    return null;
  }
  const check = checkDepositCalculation(offer, entry.amountText);
  return check.status === 'ready' ? check : null;
}

export const depositDraftFor = (applied: AppliedDeposits, offer: DepositCalculationOffer): string =>
  appliedDepositFor(applied, offer) ? (applied[depositKey(offer.id)]?.amountText ?? '') : '';

export type DepositListValues = { currency: string; amount: number | null; termMonths: number | null };

export type PendingDeposits = Readonly<Record<string, string>>;

export function carriedDepositAmount(offer: DepositCalculationOffer, values: DepositListValues): string {
  const termMatches = values.termMonths === null || (!offer.isSightDeposit && values.termMonths === offer.termMonths);
  if (values.amount === null || offer.currency === null || values.currency !== offer.currency || !termMatches) {
    return '';
  }
  return String(values.amount);
}

const withoutDeposit = (pending: PendingDeposits, key: string): PendingDeposits =>
  key in pending ? Object.fromEntries(Object.entries(pending).filter(([entry]) => entry !== key)) : pending;

export function carryDepositFromList(
  applied: AppliedDeposits,
  pending: PendingDeposits,
  offer: DepositCalculationOffer,
  values: DepositListValues,
): { applied: AppliedDeposits; pending: PendingDeposits } {
  const key = depositKey(offer.id);
  const amountText = carriedDepositAmount(offer, values);
  const cleared = clearDepositCalculation(applied, offer.id);
  const rest = withoutDeposit(pending, key);
  const check = checkDepositCalculation(offer, amountText);
  if (check.status === 'ready') {
    return { applied: applyDepositCalculation(cleared, offer, amountText), pending: rest };
  }
  if (check.status === 'invalid') {
    return { applied: cleared, pending: { ...rest, [key]: amountText } };
  }
  return { applied: cleared, pending: rest };
}

export const pendingDepositFor = (pending: PendingDeposits, offer: DepositCalculationOffer): string | null =>
  pending[depositKey(offer.id)] ?? null;

export const dropPendingDeposit = (pending: PendingDeposits, offerId: number): PendingDeposits =>
  withoutDeposit(pending, depositKey(offerId));
