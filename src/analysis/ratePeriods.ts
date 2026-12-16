import { publishedRateTypes } from '@/api/rateTypes';
import type { Loan } from '@/api/types';

export type RatePeriods =
  | { kind: 'single'; fixedMonths: number; fixedRate: number | null; laterRate: 'fixed' | 'variable' }
  | { kind: 'several' }
  | { kind: 'none' };

const numberWords: Readonly<Record<string, number>> = {
  една: 1,
  две: 2,
  три: 3,
  четири: 4,
  пет: 5,
  шест: 6,
  седум: 7,
  осум: 8,
  девет: 9,
  десет: 10,
};

const LENGTH = `(\\d+|${Object.keys(numberWords).join('|')})`;
const UNIT = '(год|месец|м(?![а-ш]))';
const periodPatterns = [
  new RegExp(`првите\\s+${LENGTH}\\s*${UNIT}`, 'gi'),
  new RegExp(`примена на фиксна каматна стапка\\s*[-–]?\\s*${LENGTH}\\s*${UNIT}`, 'gi'),
  new RegExp(`со фиксна (?:камата|каматна стапка)\\s*\\(${LENGTH}\\s*${UNIT}`, 'gi'),
  new RegExp(`после\\s+${LENGTH}(?:та)?\\s*${UNIT}`, 'gi'),
];
const STATED_FIXED_RATE = /(\d+(?:[.,]\d+)?)\s*%\s*(?:[-–]\s*)?фиксна/gi;
const LATER_FIXED_RATE = /фиксна каматна стапка во останатиот период/i;

const toNumber = (text: string) =>
  numberWords[text.toLowerCase()] ?? Number(text.replace(',', '.'));

export function statedFixedMonths(details: string): number[] {
  const lengths = periodPatterns.flatMap((pattern) =>
    [...details.matchAll(pattern)].map(([, length = '', unit = '']) =>
      unit.toLowerCase() === 'год' ? toNumber(length) * 12 : toNumber(length),
    ),
  );
  return [...new Set(lengths)];
}

function confirmedFixedRate({ nominalRate, details }: Loan): number | null {
  const stated = [...(details ?? '').matchAll(STATED_FIXED_RATE)].map(([, rate = '']) =>
    toNumber(rate),
  );
  return stated.length === 0 || stated.some((rate) => rate === nominalRate) ? nominalRate : null;
}

export function findRatePeriods(loan: Loan): RatePeriods {
  const details = loan.details ?? '';
  const isCombined = loan.rateType === publishedRateTypes.combined;
  const changesToFixed = loan.rateType === publishedRateTypes.fixed && LATER_FIXED_RATE.test(details);
  if (!isCombined && !changesToFixed) {
    return { kind: 'none' };
  }
  const lengths = statedFixedMonths(details);
  const [fixedMonths] = lengths;
  if (fixedMonths === undefined) {
    return { kind: 'none' };
  }
  if (lengths.length > 1) {
    return { kind: 'several' };
  }
  if (loan.maxTermMonths === null || fixedMonths >= loan.maxTermMonths) {
    return { kind: 'none' };
  }
  return {
    kind: 'single',
    fixedMonths,
    fixedRate: confirmedFixedRate(loan),
    laterRate: changesToFixed ? 'fixed' : 'variable',
  };
}
