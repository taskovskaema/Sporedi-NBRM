import type { Offer } from '@/api/types';

export const MAX_COMPARED = 3;

export type ComparedOffer = {
  kind: Offer['kind'];
  id: number;
  identity: string;
  content: string;
};

export type ToggleOutcome = 'added' | 'removed' | 'full' | 'otherKind';

function identityOf(offer: Offer): string {
  const product = offer.kind === 'loan' ? offer.loanType : String(offer.isSightDeposit);
  return JSON.stringify([offer.bankName, product, offer.currency]);
}

const contentOf = (offer: Offer): string => JSON.stringify({ ...offer, id: null, timestamp: null });

export const toComparedOffer = (offer: Offer): ComparedOffer => ({
  kind: offer.kind,
  id: offer.id,
  identity: identityOf(offer),
  content: contentOf(offer),
});

export const refersTo = (entry: ComparedOffer, offer: Offer): boolean =>
  entry.kind === offer.kind &&
  ((entry.id === offer.id && entry.identity === identityOf(offer)) ||
    entry.content === contentOf(offer));

export const isCompared = (selection: readonly ComparedOffer[], offer: Offer): boolean =>
  selection.some((entry) => refersTo(entry, offer));

export function toggleCompared(
  selection: readonly ComparedOffer[],
  offer: Offer,
): { selection: readonly ComparedOffer[]; outcome: ToggleOutcome } {
  if (isCompared(selection, offer)) {
    return { selection: selection.filter((entry) => !refersTo(entry, offer)), outcome: 'removed' };
  }
  if (selection.some(({ kind }) => kind !== offer.kind)) {
    return { selection, outcome: 'otherKind' };
  }
  if (selection.length >= MAX_COMPARED) {
    return { selection, outcome: 'full' };
  }
  return { selection: [...selection, toComparedOffer(offer)], outcome: 'added' };
}

export type SlotConflict = 'sameOffer' | 'otherKind';

export const slotCount = (filled: number): number => Math.min(MAX_COMPARED, Math.max(2, filled + 1));

export function slotConflict(
  selection: readonly ComparedOffer[],
  slot: number,
  offer: Offer,
): SlotConflict | null {
  const others = selection.filter((_, index) => index !== slot);
  if (others.some((entry) => refersTo(entry, offer))) {
    return 'sameOffer';
  }
  return others.some(({ kind }) => kind !== offer.kind) ? 'otherKind' : null;
}

export function fillSlot(
  selection: readonly ComparedOffer[],
  slot: number,
  offer: Offer,
): readonly ComparedOffer[] {
  if (slotConflict(selection, slot, offer) !== null || slot < 0 || slot >= MAX_COMPARED) {
    return selection;
  }
  if (slot < selection.length) {
    return selection.map((entry, index) => (index === slot ? toComparedOffer(offer) : entry));
  }
  return [...selection, toComparedOffer(offer)];
}

export function resolveCompared<Item extends Offer>(
  selection: readonly ComparedOffer[],
  offers: readonly Item[],
): { entry: ComparedOffer; offer: Item | null }[] {
  return selection.map((entry) => {
    const matching = offers.filter((offer) => refersTo(entry, offer));
    return { entry, offer: matching.find(({ id }) => id === entry.id) ?? matching[0] ?? null };
  });
}

export function isComparedOffer(value: unknown): value is ComparedOffer {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const entry = value as Partial<ComparedOffer>;
  return (
    (entry.kind === 'loan' || entry.kind === 'deposit') &&
    typeof entry.id === 'number' &&
    typeof entry.identity === 'string' &&
    typeof entry.content === 'string'
  );
}

export function parseSelection(stored: string | null): ComparedOffer[] {
  try {
    const value: unknown = JSON.parse(stored ?? '[]');
    if (!Array.isArray(value)) {
      return [];
    }
    const entries = value.filter(isComparedOffer);
    return entries.filter(({ kind }) => kind === entries[0]?.kind).slice(0, MAX_COMPARED);
  } catch {
    return [];
  }
}
