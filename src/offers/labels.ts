import type { Deposit, Loan, Offer } from '@/api/types';
import { formatMonths } from '@/format/format';
import type { Texts } from '@/i18n/language';

export function loanBadges(loan: Loan, t: Texts): string[] {
  return [
    loan.hasCurrencyClause ? t.currencyClause : null,
    loan.isSecured ? t.secured : null,
    loan.incomeSource ? t.incomeSourceBadge(loan.incomeSource) : null,
  ].filter((label): label is string => label !== null);
}

export function depositTerm(deposit: Deposit, t: Texts): string {
  return deposit.isSightDeposit ? t.sightDepositShort : formatMonths(deposit.termMonths, t);
}

export function offerTitle(offer: Offer, t: Texts): string {
  if (offer.kind === 'loan') {
    return offer.loanType ?? t.noData;
  }
  return offer.isSightDeposit ? t.sightDeposit : t.termDeposit;
}

export function yesNo(value: boolean | null, t: Texts): string {
  if (value === null) {
    return t.noData;
  }
  return value ? t.yes : t.no;
}
