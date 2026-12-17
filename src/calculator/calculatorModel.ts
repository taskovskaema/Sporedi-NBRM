import type { Deposit, Loan } from '@/api/types';
import { depositUnavailable } from '@/calculators/depositCalculation';
import { hasSingleRepayment } from '@/calculators/loanNotices';
import type { CalculationOffer } from '@/calculators/offerCalculation';
import { requiredPrincipal, summarizeDeposit, type DepositSummary } from '@/finance/deposit';
import { maxPrincipal } from '@/finance/loan';
import { DENAR } from '@/format/format';
import { toAmountText } from '@/format/parseInput';
import { reverseMatch } from '@/reverse/reverseSearch';

export type CalculatorTab = 'loan' | 'deposit';
export type LoanMode = 'payment' | 'borrow';
export type DepositMode = 'earn' | 'invest';

export type CalculatorParams = {
  tab?: string;
  mode?: string;
  offerId?: string;
  amount?: string;
  months?: string;
  payment?: string;
  currency?: string;
};

export const readTab = (value: string | undefined): CalculatorTab =>
  value === 'deposit' ? 'deposit' : 'loan';

export const readLoanMode = (value: string | undefined): LoanMode =>
  value === 'borrow' ? 'borrow' : 'payment';

export const readDepositMode = (value: string | undefined): DepositMode =>
  value === 'invest' ? 'invest' : 'earn';

const definedParams = (params: CalculatorParams): Record<string, string> =>
  Object.fromEntries(
    Object.entries(params).filter((entry): entry is [string, string] => typeof entry[1] === 'string'),
  );

export const calculatorLink = (params: CalculatorParams) => ({
  pathname: '/calculator' as const,
  params: definedParams(params),
});

export const loanCalculatorLink = (params: Pick<CalculatorParams, 'offerId' | 'amount' | 'months'>) =>
  calculatorLink({ tab: 'loan', mode: 'payment', ...params });

export const borrowCalculatorLink = (payment: string | undefined, currency: string | undefined) =>
  calculatorLink({ tab: 'loan', mode: 'borrow', payment, currency });

export const depositCalculatorLink = (offerId: string | undefined) =>
  calculatorLink({ tab: 'deposit', mode: 'earn', offerId });

export const manualLoanOffer = (annualRate: number | null, currency: string | null): CalculationOffer => ({
  id: 0,
  currency,
  nominalRate: annualRate,
  maxAmount: null,
  maxTermMonths: null,
  rateType: null,
});

export const stepFor = (currency: string | null, denarStep: number, foreignStep: number): number =>
  currency === null || currency === DENAR ? denarStep : foreignStep;

export function stepAmount(value: number | null, step: number, direction: 1 | -1): string {
  const base = value ?? 0;
  const next = direction === 1 ? (Math.floor(base / step) + 1) * step : (Math.ceil(base / step) - 1) * step;
  if (next <= 0) {
    return '';
  }
  return Number.isInteger(next) ? String(next) : toAmountText(next);
}

export function stepMonths(value: number | null, step: number, direction: 1 | -1, maximum: number): string {
  const base = value ?? 0;
  const next = direction === 1 ? (Math.floor(base / step) + 1) * step : (Math.ceil(base / step) - 1) * step;
  return String(Math.min(maximum, Math.max(1, next)));
}

export type BorrowCheck =
  | { status: 'singleRepayment' }
  | { status: 'rateMissing' }
  | { status: 'termTooLong' }
  | { status: 'ready'; principal: number; isCapped: boolean };

export function borrowForOffer(loan: Loan, payment: number, months: number): BorrowCheck {
  if (hasSingleRepayment(loan)) {
    return { status: 'singleRepayment' };
  }
  if (loan.nominalRate === null) {
    return { status: 'rateMissing' };
  }
  if (loan.maxTermMonths !== null && months > loan.maxTermMonths) {
    return { status: 'termTooLong' };
  }
  const match = reverseMatch(loan, payment, months);
  return match === null
    ? { status: 'rateMissing' }
    : { status: 'ready', principal: match.principal, isCapped: match.isCapped };
}

export function borrowForRate(annualRate: number, payment: number, months: number): BorrowCheck {
  const principal = maxPrincipal(payment, annualRate, months);
  return principal === null ? { status: 'rateMissing' } : { status: 'ready', principal, isCapped: false };
}

export type DepositTarget = { kind: 'amount'; amount: number } | { kind: 'interest'; interest: number };

export type DepositOutcome = { principal: number; summary: DepositSummary };

export function depositOutcome(annualRate: number, months: number, target: DepositTarget): DepositOutcome | null {
  const principal =
    target.kind === 'amount'
      ? target.amount
      : requiredPrincipal({ interest: target.interest, annualRate, months });
  if (principal === null) {
    return null;
  }
  const summary = summarizeDeposit({ principal, annualRate, months });
  return summary === null ? null : { principal, summary };
}

export type DepositOfferCheck =
  | { status: 'unavailable'; reason: NonNullable<ReturnType<typeof depositUnavailable>> }
  | { status: 'termMismatch'; termMonths: number }
  | { status: 'unreachable' }
  | { status: 'belowMinimum'; minAmount: number; outcome: DepositOutcome | null }
  | { status: 'ready'; outcome: DepositOutcome };

export function checkDepositOffer(deposit: Deposit, months: number, target: DepositTarget): DepositOfferCheck {
  const reason = depositUnavailable(deposit);
  if (reason !== null || deposit.nominalRate === null || deposit.termMonths === null) {
    return { status: 'unavailable', reason: reason ?? 'rateMissing' };
  }
  if (deposit.termMonths !== months) {
    return { status: 'termMismatch', termMonths: deposit.termMonths };
  }
  const outcome = depositOutcome(deposit.nominalRate, months, target);
  if (outcome === null) {
    return { status: 'unreachable' };
  }
  if (deposit.minAmount !== null && outcome.principal < deposit.minAmount) {
    return { status: 'belowMinimum', minAmount: deposit.minAmount, outcome: target.kind === 'amount' ? null : outcome };
  }
  return { status: 'ready', outcome };
}

export type DepositMatch = { deposit: Deposit; check: DepositOfferCheck };

export function matchingDeposits(
  deposits: readonly Deposit[],
  currency: string | null,
  months: number,
  target: DepositTarget,
): DepositMatch[] {
  const value = (check: DepositOfferCheck) =>
    check.status === 'ready' || (check.status === 'belowMinimum' && check.outcome !== null)
      ? check.outcome
      : null;
  return deposits
    .filter((deposit) => deposit.currency === currency && depositUnavailable(deposit) === null && deposit.termMonths === months)
    .map((deposit) => ({ deposit, check: checkDepositOffer(deposit, months, target) }))
    .filter(({ check }) => check.status === 'ready' || check.status === 'belowMinimum')
    .sort((first, second) => {
      const a = value(first.check);
      const b = value(second.check);
      if (a === null || b === null) {
        return a === null ? (b === null ? 0 : 1) : -1;
      }
      return target.kind === 'amount'
        ? b.summary.interest - a.summary.interest
        : a.principal - b.principal;
    });
}
