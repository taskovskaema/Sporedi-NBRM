import type { Loan } from '@/api/types';
import { singleRepaymentNotice } from '@/calculators/loanNotices';
import { maxPrincipal, summarizeLoan, type LoanSummary } from '@/finance/loan';

export type ReverseCriteria = {
  payment: number;
  months: number;
  currency: string | null;
  loanType: string | null;
  neededAmount: number | null;
};

export type ReverseMatch = {
  loan: Loan;
  principal: number;
  isCapped: boolean;
  summary: LoanSummary;
};

function matchLoan(loan: Loan, payment: number, months: number): ReverseMatch | null {
  if (loan.nominalRate === null || singleRepaymentNotice(loan) !== null) {
    return null;
  }
  const affordable = maxPrincipal(payment, loan.nominalRate, months);
  if (affordable === null) {
    return null;
  }
  const isCapped = loan.maxAmount !== null && affordable > loan.maxAmount;
  const principal = isCapped && loan.maxAmount !== null ? loan.maxAmount : affordable;
  const summary = summarizeLoan({ principal, annualRate: loan.nominalRate, months });
  return summary === null ? null : { loan, principal, isCapped, summary };
}

export function reverseSearch(
  loans: readonly Loan[],
  { payment, months, currency, loanType, neededAmount }: ReverseCriteria,
): { matches: ReverseMatch[]; skipped: number } {
  const candidates = loans.filter(
    (loan) =>
      loan.currency === currency &&
      (loanType === null || loan.loanType === loanType) &&
      loan.maxTermMonths !== null &&
      loan.maxTermMonths >= months,
  );
  const calculated = candidates
    .map((loan) => matchLoan(loan, payment, months))
    .filter((match) => match !== null);
  return {
    matches: calculated
      .filter(({ principal }) => neededAmount === null || principal >= neededAmount)
      .sort((first, second) => second.principal - first.principal),
    skipped: candidates.length - calculated.length,
  };
}
