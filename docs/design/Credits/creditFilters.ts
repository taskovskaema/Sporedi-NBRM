export type InterestType = 'fixed' | 'variable' | 'mixed';
export type SortOption = 'skt' | 'nominal' | 'term';
export type CreditOfferData = {
  id: string;
  bankId: string;
  bankName: string;
  promo?: boolean; // Only confirmed active offers
  creditType: string;
  currency: string;
  skt: number | null;
  nominalRate: number | null;
  maxAmount: number | null;
  maxTermMonths: number | null;
  interestType?: InterestType;
  incomeType?: string | null;
  isLoanSecured?: boolean | null;
  foreignExchangeClause?: boolean | null;
};

export type CreditFilters = {
  currency: string | null;
  amount: string;
  term: string;
  rateType: InterestType | null;
  bankIds: string[];
  incomeType: string | null;
  isLoanSecured: boolean | null;
  foreignExchangeClause: boolean | null;
};

export const emptyFilters = (): CreditFilters => ({
  currency: null,
  amount: '',
  term: '',
  rateType: null,
  bankIds: [],
  incomeType: null,
  isLoanSecured: null,
  foreignExchangeClause: null,
});

export const isKnown = (value: number | null | undefined): value is number =>
  typeof value === 'number' && Number.isFinite(value);

export const hasPositiveInput = (value: string): boolean =>
  value.trim() !== '' && Number.isSafeInteger(Number(value)) && Number(value) > 0;

export function activeFilterCount(f: CreditFilters) {
  return Number(!!f.currency) + Number(hasPositiveInput(f.amount)) +
    Number(hasPositiveInput(f.term)) + Number(!!f.rateType) +
    Number(f.bankIds.length > 0) + Number(f.incomeType !== null) +
    Number(f.isLoanSecured !== null) + Number(f.foreignExchangeClause !== null);
}

export function filterOffers<T extends CreditOfferData>(
  offers: readonly T[],
  filters: CreditFilters,
  category: string | null,
  savedOnly: boolean,
  savedIds: ReadonlySet<string>,
  promoOnly = false,
): T[] {
  const amount = hasPositiveInput(filters.amount) ? Number(filters.amount) : null;
  const term = hasPositiveInput(filters.term) ? Number(filters.term) : null;
  // Never compare amounts expressed in different currencies.
  if (amount !== null && !filters.currency) return [];

  return offers.filter((offer) => {
    if (promoOnly && offer.promo !== true) return false;
    if (category && offer.creditType !== category) return false;
    if (savedOnly && !savedIds.has(offer.id)) return false;
    if (filters.currency && offer.currency !== filters.currency) return false;
    if (amount !== null && (!isKnown(offer.maxAmount) || offer.maxAmount < amount)) return false;
    if (term !== null && (!isKnown(offer.maxTermMonths) || offer.maxTermMonths < term)) return false;
    if (filters.rateType && offer.interestType !== filters.rateType) return false;
    if (filters.bankIds.length && !filters.bankIds.includes(offer.bankId)) return false;
    if (filters.incomeType !== null && offer.incomeType !== filters.incomeType) return false;
    if (filters.isLoanSecured !== null && offer.isLoanSecured !== filters.isLoanSecured) return false;
    if (filters.foreignExchangeClause !== null && offer.foreignExchangeClause !== filters.foreignExchangeClause) return false;
    return true;
  });
}

export function sortOffers<T extends CreditOfferData>(offers: readonly T[], sort: SortOption): T[] {
  const field = sort === 'skt' ? 'skt' : sort === 'nominal' ? 'nominalRate' : 'maxTermMonths';
  return [...offers].sort((a, b) => {
    const av = a[field], bv = b[field];
    if (!isKnown(av)) return !isKnown(bv) ? 0 : 1;
    if (!isKnown(bv)) return -1;
    return sort === 'term' ? bv - av : av - bv;
  });
}

// The second input is own contribution, not a monthly payment or eligibility check.
export function getRequiredLoan(price: string, own: string): {
  amount: number | null; percent: number | null; error: string | null;
} {
  if (price === '') return {
    amount: null, percent: null,
    error: own !== '' && Number(own) !== 0 ? 'Внесете вредност на недвижноста.' : null,
  };
  const p = Number(price);
  const contribution = own === '' ? 0 : Number(own);
  if (!Number.isSafeInteger(p) || p <= 0 || !Number.isSafeInteger(contribution) || contribution < 0) {
    return { amount: null, percent: null, error: 'Внесете валидни износи.' };
  }
  if (contribution >= p) {
    return { amount: null, percent: null, error: 'Учеството мора да биде помало од вредноста на недвижноста.' };
  }
  return { amount: p - contribution, percent: contribution / p * 100, error: null };
}
