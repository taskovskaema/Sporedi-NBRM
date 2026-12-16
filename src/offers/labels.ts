import type { Deposit, Loan, Offer } from '@/api/types';
import { formatMonths, NO_DATA } from '@/format/format';

export function loanBadges(loan: Loan): string[] {
  return [
    loan.hasCurrencyClause ? 'Валутна клаузула' : null,
    loan.isSecured ? 'Обезбеден' : null,
    loan.incomeSource ? `Примања во: ${loan.incomeSource}` : null,
  ].filter((label): label is string => label !== null);
}

export function depositTerm(deposit: Deposit): string {
  return deposit.isSightDeposit ? 'По видување' : formatMonths(deposit.termMonths);
}

export function offerTitle(offer: Offer): string {
  if (offer.kind === 'loan') {
    return offer.loanType ?? NO_DATA;
  }
  return offer.isSightDeposit ? 'Депозит по видување' : 'Орочен депозит';
}

export function yesNo(value: boolean | null): string {
  if (value === null) {
    return NO_DATA;
  }
  return value ? 'Да' : 'Не';
}
