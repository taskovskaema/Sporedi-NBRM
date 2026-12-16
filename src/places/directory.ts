import type { Bank } from '@/api/types';
import { compareMacedonian } from '@/offers/sorting';

import { createBankMatcher } from './matchBank';
import type { Place, PlaceKind } from './types';

export const OTHER_BANK = 'Друго';

export type BankPlace = Place & { bankName: string };

export type PlaceFilters = { kind: PlaceKind | null; banks: readonly string[] };

export const emptyPlaceFilters: PlaceFilters = { kind: null, banks: [] };

export const kindLabels: Readonly<Record<PlaceKind, string>> = {
  atm: 'Банкомат',
  bank: 'Банка или филијала',
};

export function assignBanks(places: readonly Place[], banks: readonly Bank[]): BankPlace[] {
  const match = createBankMatcher(banks);
  return places.map((place) => ({ ...place, bankName: match(place) ?? OTHER_BANK }));
}

export function listBankNames(places: readonly BankPlace[]): string[] {
  const names = [...new Set(places.map(({ bankName }) => bankName))];
  return names.sort(
    (first, second) =>
      Number(first === OTHER_BANK) - Number(second === OTHER_BANK) ||
      compareMacedonian(first, second),
  );
}

export const filterPlaces = (
  places: readonly BankPlace[],
  { kind, banks }: PlaceFilters,
): BankPlace[] =>
  places.filter(
    (place) =>
      (kind === null || place.kind === kind) &&
      (banks.length === 0 || banks.includes(place.bankName)),
  );

export function placeTitle({ bankName, name, brand, operator }: BankPlace): string | null {
  return bankName === OTHER_BANK ? (name ?? brand ?? operator) : bankName;
}
