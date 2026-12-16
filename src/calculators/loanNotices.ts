import type { Loan } from '@/api/types';
import { findSentences } from '@/text/sentences';

export type LoanNotice = { message: string; quotes: string[] };

const FIXED_RATE = 'Фиксна';
const LATER_PERIOD =
  /потоа|(?<!не)променлив|варијабилн|по истек|по завршување на периодот|останатиот период|(^|\s)после\s|НРКС|ЕУРИБОР|EURIBOR/i;
const LATER_FIXED_PERIOD = /потоа|останатиот период|по истек/i;
const SINGLE_REPAYMENT = /еднократн[а-ш]*\s+(доспевање|отплата|враќање)/i;

const withNumber = (sentences: string[]) => sentences.filter((sentence) => /\d/.test(sentence));

export function rateChangeNotice(loan: Loan): LoanNotice | null {
  if (loan.rateType === null) {
    return null;
  }
  if (loan.rateType === FIXED_RATE) {
    const quotes = withNumber(findSentences(loan.details, LATER_FIXED_PERIOD));
    return quotes.length === 0
      ? null
      : { message: 'Понудата наведува друга стапка за подоцнежниот период', quotes };
  }
  return {
    message: 'Ратата ќе се промени по истекот на фиксниот период',
    quotes: withNumber(findSentences(loan.details, LATER_PERIOD)),
  };
}

export function singleRepaymentNotice(loan: Loan): LoanNotice | null {
  const quotes = findSentences(loan.details, SINGLE_REPAYMENT);
  return quotes.length === 0
    ? null
    : {
        message:
          'Понудата наведува еднократно враќање на главницата. Пресметката со еднакви месечни рати не важи за таков начин на отплата.',
        quotes,
      };
}
