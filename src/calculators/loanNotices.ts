import { publishedRateTypes } from '@/api/rateTypes';
import type { Loan } from '@/api/types';
import type { Texts } from '@/i18n/language';
import { findSentences } from '@/text/sentences';

export type LoanNotice = { message: string; quotes: string[] };

const LATER_PERIOD =
  /потоа|(?<!не)променлив|варијабилн|по истек|по завршување на периодот|останатиот период|(^|\s)после\s|НРКС|ЕУРИБОР|EURIBOR/i;
const LATER_FIXED_PERIOD = /потоа|останатиот период|по истек/i;
const SINGLE_REPAYMENT = /еднократн[а-ш]*\s+(доспевање|отплата|враќање)/i;

const withNumber = (sentences: string[]) => sentences.filter((sentence) => /\d/.test(sentence));

export function rateChangeNotice(loan: Loan, t: Texts): LoanNotice | null {
  if (loan.rateType === null) {
    return null;
  }
  if (loan.rateType === publishedRateTypes.fixed) {
    const quotes = withNumber(findSentences(loan.details, LATER_FIXED_PERIOD));
    return quotes.length === 0
      ? null
      : { message: t.laterRateNotice, quotes };
  }
  return {
    message: t.paymentWillChange,
    quotes: withNumber(findSentences(loan.details, LATER_PERIOD)),
  };
}

const singleRepaymentQuotes = (loan: Loan) => findSentences(loan.details, SINGLE_REPAYMENT);

export const hasSingleRepayment = (loan: Loan): boolean => singleRepaymentQuotes(loan).length > 0;

export function singleRepaymentNotice(loan: Loan, t: Texts): LoanNotice | null {
  const quotes = singleRepaymentQuotes(loan);
  return quotes.length === 0 ? null : { message: t.singleRepayment, quotes };
}
