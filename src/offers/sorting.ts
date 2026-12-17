import type { Deposit, Loan, Offer } from '@/api/types';
import type { Texts } from '@/i18n/language';

export type SortDirection = 'asc' | 'desc';
export type SortKey = 'nominalRate' | 'totalCostRate' | 'amount' | 'term' | 'bank';
export type SortState = { key: SortKey; direction: SortDirection };
export type SortOption = { key: SortKey; label: string };

export const loanSortOptions = (t: Texts): readonly SortOption[] => [
  { key: 'nominalRate', label: t.nominalRateShort },
  { key: 'totalCostRate', label: t.totalCostRateSort },
  { key: 'amount', label: t.maxAmount },
  { key: 'term', label: t.maxTerm },
  { key: 'bank', label: t.bank },
];

export const depositSortOptions = (t: Texts): readonly SortOption[] => [
  { key: 'nominalRate', label: t.nominalRateShort },
  { key: 'amount', label: t.minAmount },
  { key: 'term', label: t.term },
  { key: 'bank', label: t.bank },
];

export const defaultLoanSort: SortState = { key: 'totalCostRate', direction: 'asc' };
export const defaultDepositSort: SortState = { key: 'nominalRate', direction: 'desc' };

type SortValue = number | string | null;

function loanValue(loan: Loan, key: SortKey): SortValue {
  switch (key) {
    case 'nominalRate':
      return loan.nominalRate;
    case 'totalCostRate':
      return loan.totalCostRate;
    case 'amount':
      return loan.maxAmount;
    case 'term':
      return loan.maxTermMonths;
    case 'bank':
      return loan.bankName;
  }
}

function depositValue(deposit: Deposit, key: SortKey): SortValue {
  switch (key) {
    case 'nominalRate':
      return deposit.nominalRate;
    case 'totalCostRate':
      return null;
    case 'amount':
      return deposit.minAmount;
    case 'term':
      return deposit.isSightDeposit ? 0 : deposit.termMonths;
    case 'bank':
      return deposit.bankName;
  }
}

export const sortValue = (offer: Offer, key: SortKey): SortValue =>
  offer.kind === 'loan' ? loanValue(offer, key) : depositValue(offer, key);

const alphabet = 'абвгдѓежзѕијклљмнњопрстќуфхцчџш';
const latinOffset = 0x10000;

function letterRank(letter: string): number {
  const index = alphabet.indexOf(letter);
  return index === -1 ? letter.charCodeAt(0) - latinOffset : index;
}

export function compareMacedonian(first: string, second: string): number {
  const left = first.toLowerCase();
  const right = second.toLowerCase();
  const shared = Math.min(left.length, right.length);
  for (let index = 0; index < shared; index += 1) {
    const difference = letterRank(left.charAt(index)) - letterRank(right.charAt(index));
    if (difference !== 0) {
      return difference;
    }
  }
  return left.length - right.length;
}

function compareValues(first: number | string, second: number | string): number {
  return typeof first === 'number' && typeof second === 'number'
    ? first - second
    : compareMacedonian(String(first), String(second));
}

export function sortOffers<Item extends Offer>(offers: readonly Item[], sort: SortState): Item[] {
  const sign = sort.direction === 'asc' ? 1 : -1;
  return [...offers].sort((first, second) => {
    const left = sortValue(first, sort.key);
    const right = sortValue(second, sort.key);
    if (left === null || right === null) {
      return Number(left === null) - Number(right === null);
    }
    return sign * compareValues(left, right);
  });
}
