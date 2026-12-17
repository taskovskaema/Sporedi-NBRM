import type { Offer } from '@/api/types';
import {
  isComparedOffer,
  refersTo,
  toComparedOffer,
  type ComparedOffer,
} from '@/compare/selection';

export type SavedOffer = ComparedOffer & { savedAt?: string };

export const isSaved = (saved: readonly SavedOffer[], offer: Offer): boolean =>
  saved.some((entry) => refersTo(entry, offer));

export function toggleSaved(
  saved: readonly SavedOffer[],
  offer: Offer,
  now: Date = new Date(),
): readonly SavedOffer[] {
  return isSaved(saved, offer)
    ? saved.filter((entry) => !refersTo(entry, offer))
    : [...saved, { ...toComparedOffer(offer), savedAt: now.toISOString() }];
}

export function saveAllOffers(
  saved: readonly SavedOffer[],
  offers: readonly Offer[],
  now: Date = new Date(),
): { saved: readonly SavedOffer[]; added: number; skipped: number } {
  const next: SavedOffer[] = [...saved];
  for (const offer of offers) {
    if (!isSaved(next, offer)) {
      next.push({ ...toComparedOffer(offer), savedAt: now.toISOString() });
    }
  }
  const added = next.length - saved.length;
  return { saved: next, added, skipped: offers.length - added };
}

export const savedOfKind = (
  saved: readonly SavedOffer[],
  kind: Offer['kind'],
): readonly SavedOffer[] => saved.filter((entry) => entry.kind === kind);

function savedText(entry: SavedOffer, field: string): string | null {
  try {
    const content: unknown = JSON.parse(entry.content);
    if (typeof content === 'object' && content !== null && field in content) {
      const value: unknown = (content as Record<string, unknown>)[field];
      return typeof value === 'string' ? value : null;
    }
    return null;
  } catch {
    return null;
  }
}

export const savedBankName = (entry: SavedOffer): string | null => savedText(entry, 'bankName');

export const savedLoanType = (entry: SavedOffer): string | null => savedText(entry, 'loanType');

export function savedIsSightDeposit(entry: SavedOffer): boolean | null {
  try {
    const content: unknown = JSON.parse(entry.content);
    if (typeof content === 'object' && content !== null && 'isSightDeposit' in content) {
      return typeof content.isSightDeposit === 'boolean' ? content.isSightDeposit : null;
    }
    return null;
  } catch {
    return null;
  }
}

const withSavedAt = (value: unknown): SavedOffer | null => {
  if (!isComparedOffer(value)) {
    return null;
  }
  const savedAt = (value as { savedAt?: unknown }).savedAt;
  const { kind, id, identity, content } = value;
  return typeof savedAt === 'string'
    ? { kind, id, identity, content, savedAt }
    : { kind, id, identity, content };
};

export function parseSaved(stored: string | null): SavedOffer[] {
  try {
    const value: unknown = JSON.parse(stored ?? '[]');
    return Array.isArray(value)
      ? value.map(withSavedAt).filter((entry): entry is SavedOffer => entry !== null)
      : [];
  } catch {
    return [];
  }
}
