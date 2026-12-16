import type { Loan } from '@/api/types';
import { formatMonths, formatOfferAmount } from '@/format/format';
import type { Texts } from '@/i18n/language';

export function loanLimitWarnings(
  loan: Loan,
  amount: number | null,
  months: number | null,
  t: Texts,
): string[] {
  const warnings: string[] = [];
  if (loan.nominalRate === null) {
    warnings.push(t.rateMissing);
  }
  if (amount !== null && loan.maxAmount !== null && amount > loan.maxAmount) {
    warnings.push(
      t.amountTooHigh(formatOfferAmount(loan.maxAmount, loan.currency, t)),
    );
  }
  if (months !== null && loan.maxTermMonths !== null && months > loan.maxTermMonths) {
    warnings.push(
      t.termTooLong(formatMonths(loan.maxTermMonths, t)),
    );
  }
  return warnings;
}
