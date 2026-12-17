import type { Offer } from '@/api/types';
import { resolveCompared } from '@/compare/selection';
import type { Texts } from '@/i18n/language';
import { offerTitle } from '@/offers/labels';
import { compareMacedonian, sortValue, type SortDirection } from '@/offers/sorting';

import { savedBankName, savedIsSightDeposit, savedLoanType, type SavedOffer } from './saved';

export type SavedRow = { entry: SavedOffer; offer: Offer | null };

export type SavedSortKey = 'totalCostRate' | 'nominalRate' | 'amount' | 'savedAt';
export type SavedSort = { key: SavedSortKey; direction: SortDirection };

export type SavedFilters = {
  kind: Offer['kind'] | null;
  categories: readonly string[];
  banks: readonly string[];
};

export const emptySavedFilters: SavedFilters = { kind: null, categories: [], banks: [] };
export const defaultSavedSort: SavedSort = { key: 'savedAt', direction: 'desc' };

export const resolveSaved = (saved: readonly SavedOffer[], offers: readonly Offer[]): SavedRow[] =>
  saved.map((entry) => ({ entry, offer: resolveCompared([entry], offers)[0]?.offer ?? null }));

export const rowBank = ({ entry, offer }: SavedRow): string | null =>
  offer ? offer.bankName : savedBankName(entry);

export function rowCategory({ entry, offer }: SavedRow, t: Texts): string | null {
  if (offer) {
    return offerTitle(offer, t);
  }
  if (entry.kind === 'loan') {
    return savedLoanType(entry);
  }
  const isSight = savedIsSightDeposit(entry);
  if (isSight === null) {
    return null;
  }
  return isSight ? t.sightDeposit : t.termDeposit;
}

const uniqueSorted = (values: readonly (string | null)[]): string[] =>
  [...new Set(values.filter((value): value is string => value !== null))].sort(compareMacedonian);

export const savedBankOptions = (rows: readonly SavedRow[]): string[] => uniqueSorted(rows.map(rowBank));

export const savedCategoryOptions = (
  rows: readonly SavedRow[],
  kind: Offer['kind'] | null,
  t: Texts,
): string[] =>
  uniqueSorted(rows.filter(({ entry }) => kind === null || entry.kind === kind).map((row) => rowCategory(row, t)));

export function filterSaved(rows: readonly SavedRow[], filters: SavedFilters, t: Texts): SavedRow[] {
  return rows.filter((row) => {
    const bank = rowBank(row);
    const category = rowCategory(row, t);
    return (
      (filters.kind === null || row.entry.kind === filters.kind) &&
      (filters.banks.length === 0 || (bank !== null && filters.banks.includes(bank))) &&
      (filters.categories.length === 0 || (category !== null && filters.categories.includes(category)))
    );
  });
}

function rowValue({ entry, offer }: SavedRow, key: SavedSortKey): number | null {
  if (key === 'savedAt') {
    const time = entry.savedAt ? Date.parse(entry.savedAt) : Number.NaN;
    return Number.isNaN(time) ? null : time;
  }
  if (!offer) {
    return null;
  }
  const value = sortValue(offer, key);
  return typeof value === 'number' ? value : null;
}

export function sortSaved(rows: readonly SavedRow[], sort: SavedSort): SavedRow[] {
  const sign = sort.direction === 'asc' ? 1 : -1;
  return [...rows].sort((first, second) => {
    if ((first.offer === null) !== (second.offer === null)) {
      return first.offer === null ? 1 : -1;
    }
    const left = rowValue(first, sort.key);
    const right = rowValue(second, sort.key);
    if (left === null || right === null) {
      return Number(left === null) - Number(right === null);
    }
    return sign * (left - right);
  });
}

export const countSavedFilters = ({ kind, categories, banks }: SavedFilters): number =>
  Number(kind !== null) + categories.length + banks.length;
