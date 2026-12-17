import { formatMonths, formatOfferAmount } from '@/format/format';
import type { Texts } from '@/i18n/language';

import type { DepositUnavailable } from './depositCalculation';
import type { CalculationError, CalculationOffer } from './offerCalculation';

export function calculationErrorTexts(
  errors: readonly CalculationError[],
  offer: Pick<CalculationOffer, 'currency' | 'maxAmount' | 'maxTermMonths'>,
  t: Texts,
): string[] {
  const maxAmount = formatOfferAmount(offer.maxAmount, offer.currency, t);
  const maxTerm = formatMonths(offer.maxTermMonths, t);
  return errors.map(
    (error) =>
      ({
        amountInvalid: t.enterAmount,
        monthsInvalid: t.enterMonths,
        amountTooHigh: t.amountTooHigh(maxAmount),
        termTooLong: t.termTooLong(maxTerm),
        rateMissing: t.rateMissing,
      })[error],
  );
}

export const depositUnavailableText = (reason: DepositUnavailable, t: Texts): string =>
  ({
    sightDeposit: t.noEstimateSight,
    rateTypeMissing: t.noEstimateRateType,
    notFixedRate: t.noEstimateNotFixed,
    rateMissing: t.noEstimateRate,
    termMissing: t.noEstimateTerm,
    paidInAdvance: t.noEstimateInAdvance,
  })[reason];
