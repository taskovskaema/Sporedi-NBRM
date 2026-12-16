import type { Loan } from '@/api/types';
import { formatMonths, formatOfferAmount } from '@/format/format';

export function loanLimitWarnings(
  loan: Loan,
  amount: number | null,
  months: number | null,
): string[] {
  const warnings: string[] = [];
  if (loan.nominalRate === null) {
    warnings.push('Понудата нема податок за номинална стапка, па пресметка не е можна.');
  }
  if (amount !== null && loan.maxAmount !== null && amount > loan.maxAmount) {
    warnings.push(
      `Износот е поголем од најголемиот износ за оваа понуда: ${formatOfferAmount(loan.maxAmount, loan.currency)}`,
    );
  }
  if (months !== null && loan.maxTermMonths !== null && months > loan.maxTermMonths) {
    warnings.push(
      `Рокот е подолг од максималниот рок за оваа понуда: ${formatMonths(loan.maxTermMonths)}`,
    );
  }
  return warnings;
}
