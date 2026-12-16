import { mapLoans } from '@/api/mappers';
import { rateChangeNotice, singleRepaymentNotice } from '@/calculators/loanNotices';
import { parseAmount, parseMonths, parseRate } from '@/format/parseInput';
import { splitSentences } from '@/text/sentences';
import { mk } from '@/i18n/mk';

import loanFixture from './fixtures/loan.json';

const loans = mapLoans(loanFixture);
const loanById = (id: number) => loans.find((loan) => loan.id === id)!;

describe('number input', () => {
  it.each([
    ['300000', 300000],
    ['300.000', 300000],
    ['1.234.567,89', 1234567.89],
    ['1 500 000', 1500000],
    ['1234,5', 1234.5],
    ['12.5', 12.5],
    ['5000.', 5000],
  ])('reads the amount %s', (input, expected) => {
    expect(parseAmount(input)).toBe(expected);
  });

  it.each(['', '0', 'abc', '-5', '1,2,3', '1.2.3', '9999999999999'])(
    'rejects the amount "%s"',
    (input) => {
      expect(parseAmount(input)).toBeNull();
    },
  );

  it('reads rates and months', () => {
    expect(parseRate('5,5')).toBe(5.5);
    expect(parseRate('0')).toBe(0);
    expect(parseRate('101')).toBeNull();
    expect(parseRate('')).toBeNull();
    expect(parseMonths('84')).toBe(84);
    expect(parseMonths('0')).toBeNull();
    expect(parseMonths('12,5')).toBeNull();
    expect(parseMonths('601')).toBeNull();
  });
});

describe('sentence splitting', () => {
  it('keeps decimals and abbreviations together', () => {
    expect(splitSentences('Рок до 120 м. Со камата 7.65%. Потоа 5,5%; со хипотека')).toEqual([
      'Рок до 120 м. Со камата 7.65%',
      'Потоа 5,5%',
      'со хипотека',
    ]);
    expect(splitSentences(null)).toEqual([]);
  });

  it('only returns text that is literally in the source', () => {
    for (const { details } of loans) {
      for (const sentence of splitSentences(details)) {
        expect(details).toContain(sentence);
      }
    }
  });
});

describe('loan notices', () => {
  it('quotes the later rate of a combined loan', () => {
    expect(rateChangeNotice(loanById(61866), mk)).toEqual({
      message: 'Ратата ќе се промени по истекот на фиксниот период',
      quotes: ['Потоа променлива стапка 8.55%'],
    });
  });

  it('warns every variable and combined loan even without a quote', () => {
    for (const loan of loans.filter(({ rateType }) => rateType !== 'Фиксна')) {
      expect(rateChangeNotice(loan, mk)).not.toBeNull();
    }
  });

  it('flags the only fixed loan that states a second rate', () => {
    const flagged = loans.filter(
      (loan) => loan.rateType === 'Фиксна' && rateChangeNotice(loan, mk) !== null,
    );
    expect(flagged.map(({ id }) => id)).toEqual([61890]);
  });

  it('flags loans whose principal is repaid at once, not insurance premiums', () => {
    const flagged = loans.filter((loan) => singleRepaymentNotice(loan, mk) !== null);
    expect(flagged.map(({ id }) => id)).toEqual([61901, 61902, 61903, 61919, 61920, 61921]);
  });
});
