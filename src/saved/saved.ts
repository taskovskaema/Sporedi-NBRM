import type { Offer } from '@/api/types';
import {
  isComparedOffer,
  refersTo,
  toComparedOffer,
  type ComparedOffer,
} from '@/compare/selection';

export type SavedOffer = ComparedOffer;

export const isSaved = (saved: readonly SavedOffer[], offer: Offer): boolean =>
  saved.some((entry) => refersTo(entry, offer));

export function toggleSaved(saved: readonly SavedOffer[], offer: Offer): readonly SavedOffer[] {
  return isSaved(saved, offer)
    ? saved.filter((entry) => !refersTo(entry, offer))
    : [...saved, toComparedOffer(offer)];
}

export const savedOfKind = (
  saved: readonly SavedOffer[],
  kind: Offer['kind'],
): readonly SavedOffer[] => saved.filter((entry) => entry.kind === kind);

export function savedBankName(entry: SavedOffer): string | null {
  try {
    const content: unknown = JSON.parse(entry.content);
    if (typeof content === 'object' && content !== null && 'bankName' in content) {
      return typeof content.bankName === 'string' ? content.bankName : null;
    }
    return null;
  } catch {
    return null;
  }
}

export function parseSaved(stored: string | null): SavedOffer[] {
  try {
    const value: unknown = JSON.parse(stored ?? '[]');
    return Array.isArray(value) ? value.filter(isComparedOffer) : [];
  } catch {
    return [];
  }
}
