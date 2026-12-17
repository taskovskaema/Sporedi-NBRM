import { publishedRateTypes } from '@/api/rateTypes';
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
        { label: t.totalCostRate, value: formatRate(offer.totalCostRate, t) },
        { label: t.nominalRate, value: formatRate(offer.nominalRate, t) },
        { label: t.maxAmount, value: formatOfferAmount(offer.maxAmount, offer.currency, t) },
      ]
    : [
        { label: t.nominalRate, value: formatRate(offer.nominalRate, t) },
        { label: t.term, value: depositTerm(offer, t) },
        { label: t.minAmount, value: formatOfferAmount(offer.minAmount, offer.currency, t) },
      ];
}

export type CardFooter = { rateType: string; isFixed: boolean; detail: string };

export function cardFooter(offer: Offer, t: Texts): CardFooter {
  const rateType = offer.rateType === null ? `${t.rateType}: ${t.noData}` : t.rateChip(offer.rateType);
  const isFixed = offer.rateType === publishedRateTypes.fixed;
  if (offer.kind === 'deposit') {
    return { rateType, isFixed, detail: t.dataFrom(formatDataDate(offer.timestamp, t)) };
  }
  const months = offer.maxTermMonths;
  const detail =
    months !== null && months > 0 ? t.upToMonths(formatMonths(months, t)) : `${t.maxTerm}: ${t.noData}`;
  return { rateType, isFixed, detail };
}

export function yesNo(value: boolean | null, t: Texts): string {
  if (value === null) {
    return t.noData;
  }
  return value ? t.yes : t.no;
}

export type DetailLine = { label: string; value: string };

export function offerDetailLines(offer: Offer, t: Texts): DetailLine[] {
  const rateType = { label: t.rateType, value: offer.rateType ?? t.noData };
  const currency = { label: t.currency, value: offer.currency ?? t.noData };
  if (offer.kind === 'deposit') {
    return [
      rateType,
      { label: t.term, value: depositTerm(offer, t) },
      {
        label: t.minDeposit,
        value: formatOfferAmount(offer.minAmount, offer.currency, t),
      },
      currency,
    ];
  }
  return [
    { label: t.totalCostRate, value: formatRate(offer.totalCostRate, t) },
    rateType,
    { label: t.maxTerm, value: formatMonths(offer.maxTermMonths, t) },
    { label: t.maxAmount, value: formatOfferAmount(offer.maxAmount, offer.currency, t) },
    currency,
    { label: t.currencyClause, value: yesNo(offer.hasCurrencyClause, t) },
    { label: t.secured, value: yesNo(offer.isSecured, t) },
    { label: t.incomeSource, value: offer.incomeSource ?? t.noData },
  ];
}
