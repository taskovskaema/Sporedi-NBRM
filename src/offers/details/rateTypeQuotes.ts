import { findRatePeriods, statedFixedMonths } from '@/analysis/ratePeriods';
import type { Loan } from '@/api/types';
import { splitSentences } from '@/text/sentences';

export function rateTypeQuotes(loan: Loan): string[] {
  if (findRatePeriods(loan).kind === 'none') {
    return [];
  }
  return splitSentences(loan.details).filter((sentence) => statedFixedMonths(sentence).length > 0);
}
