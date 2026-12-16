import type { Offer } from '@/api/types';
import type { Texts } from '@/i18n/language';

import { offerTitle } from './labels';

export function searchOffers<Item extends Offer>(
  offers: readonly Item[],
  query: string,
  shortName: (bankName: string | null) => string | null,
  t: Texts,
): Item[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return offers.filter((offer) => {
    const haystack = [
      offer.bankName,
      shortName(offer.bankName),
      offerTitle(offer, t),
      offer.currency,
      offer.rateType,
      offer.details,
    ]
      .join(' ')
      .toLowerCase();
    return words.every((word) => haystack.includes(word));
  });
}
