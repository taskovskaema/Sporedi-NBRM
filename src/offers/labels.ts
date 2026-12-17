import type { Deposit, Offer } from '@/api/types';
import { formatDataDate, formatMonths, formatOfferAmount, formatRate } from '@/format/format';
import type { Texts } from '@/i18n/language';

export type CardFact = { label: string; value: string };

export function depositTerm(deposit: Deposit, t: Texts): string {
  return deposit.isSightDeposit ? t.sightDepositShort : formatMonths(deposit.termMonths, t);
}

export function offerTitle(offer: Offer, t: Texts): string {
  if (offer.kind === 'loan') {
    return offer.loanType ?? t.noData;
  }
  return offer.isSightDeposit ? t.sightDeposit : t.termDeposit;
}

export function cardTitle(offer: Offer, t: Texts): string {
  return offer.kind === 'loan'
    ? offerTitle(offer, t)
    : `${offerTitle(offer, t)} · ${offer.currency ?? t.noData}`;
}

export function cardFacts(offer: Offer, t: Texts): CardFact[] {
  return offer.kind === 'loan'
    ? [
        { label: t.totalCostRateCard, value: formatRate(offer.totalCostRate, t) },
        { label: t.nominalRateCard, value: formatRate(offer.nominalRate, t) },
        { label: t.maxAmount, value: formatOfferAmount(offer.maxAmount, offer.currency, t) },
      ]
    : [
        { label: t.nominalRateCard, value: formatRate(offer.nominalRate, t) },
        { label: t.term, value: depositTerm(offer, t) },
        { label: t.minAmount, value: formatOfferAmount(offer.minAmount, offer.currency, t) },
      ];
}

export const cardFooter = (offer: Offer, t: Texts): string =>
  `${offer.rateType ?? t.noData} · ${t.dataFrom(formatDataDate(offer.timestamp, t))}`;

export function yesNo(value: boolean | null, t: Texts): string {
  if (value === null) {
    return t.noData;
  }
  return value ? t.yes : t.no;
}
