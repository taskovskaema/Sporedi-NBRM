import type { Offer } from '@/api/types';
import type { Texts } from '@/i18n/language';

export type CompareCategory =
  | { type: 'loanType'; label: string; loanType: string }
  | { type: 'depositKind'; label: string; isSightDeposit: boolean }
  | { type: 'saved'; label: string };

export function categoriesFor(
  kind: Offer['kind'],
  loanTypes: readonly string[],
  t: Texts,
): CompareCategory[] {
  return kind === 'loan'
    ? loanTypes.map((loanType) => ({ type: 'loanType', label: loanType, loanType }))
    : [
        { type: 'depositKind', label: t.termDeposit, isSightDeposit: false },
        { type: 'depositKind', label: t.sightDeposit, isSightDeposit: true },
      ];
}

export function matchesCategory(offer: Offer, category: CompareCategory): boolean {
  if (category.type === 'loanType') {
    return offer.kind === 'loan' && offer.loanType === category.loanType;
  }
  if (category.type === 'depositKind') {
    return offer.kind === 'deposit' && offer.isSightDeposit === category.isSightDeposit;
  }
  return true;
}

export const sameCategory = (a: CompareCategory, b: CompareCategory): boolean =>
  a.type === b.type && a.label === b.label;

export function countByBank(offers: readonly Offer[]): ReadonlyMap<string, number> {
  const counts = new Map<string, number>();
  for (const { bankName } of offers) {
    if (bankName !== null) {
      counts.set(bankName, (counts.get(bankName) ?? 0) + 1);
    }
  }
  return counts;
}
