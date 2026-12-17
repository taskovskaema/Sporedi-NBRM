import {
  breakAfterHyphens,
  formatDataDate,
  formatMoney,
  formatMonths,
  formatNumber,
  formatOfferAmount,
  formatRate,
} from '@/format/format';
import { mk } from '@/i18n/mk';

describe('Macedonian number format', () => {
  it.each([
    [1234.56, '1.234,56'],
    [0, '0,00'],
    [347946.0801, '347.946,08'],
    [1.005, '1,01'],
    [1234567890.1, '1.234.567.890,10'],
    [-1234.5, '−1.234,50'],
    [-0.001, '0,00'],
    [0.0000001, '0,00'],
  ])('%s becomes %s', (value, expected) => {
    expect(formatNumber(value, mk)).toBe(expected);
  });

  it('shows missing data honestly', () => {
    expect(formatNumber(null, mk)).toBe(mk.noData);
    expect(formatNumber(Number.NaN, mk)).toBe(mk.noData);
    expect(formatMoney(null, 'МКД', mk)).toBe(mk.noData);
    expect(formatRate(null, mk)).toBe(mk.noData);
    expect(formatMonths(null, mk)).toBe(mk.noData);
    expect(formatDataDate(null, mk)).toBe(mk.noData);
    expect(formatDataDate('soon', mk)).toBe(mk.noData);
  });

  it('formats money, rates, terms and dates', () => {
    expect(formatMoney(1234.56, 'МКД', mk)).toBe('1.234,56 ден.');
    expect(formatOfferAmount(300000, 'ЕУР', mk)).toBe('300.000 ЕУР');
    expect(formatRate(5.5, mk)).toBe('5,50 %');
    expect(formatRate(5.596, mk)).toBe('5,596 %');
    expect(formatMonths(1, mk)).toBe('1 месец');
    expect(formatMonths(84, mk)).toBe('84 месеци');
    expect(formatDataDate('2026-12-15T10:00:45.83', mk)).toBe('15.12.2026');
  });
});

describe('line breaks', () => {
  it('allows a line break after a hyphen inside a word only', () => {
    expect(breakAfterHyphens('Потрошувачки-ненаменски')).toBe('Потрошувачки-​ненаменски');
    expect(breakAfterHyphens('Можности - Скопје')).toBe('Можности - Скопје');
  });
});
