import {
  formatDataDate,
  formatMoney,
  formatMonths,
  formatNumber,
  formatOfferAmount,
  formatRate,
  NO_DATA,
} from '@/format/format';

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
    expect(formatNumber(value)).toBe(expected);
  });

  it('shows missing data honestly', () => {
    expect(formatNumber(null)).toBe(NO_DATA);
    expect(formatNumber(Number.NaN)).toBe(NO_DATA);
    expect(formatMoney(null, 'МКД')).toBe(NO_DATA);
    expect(formatRate(null)).toBe(NO_DATA);
    expect(formatMonths(null)).toBe(NO_DATA);
    expect(formatDataDate(null)).toBe(NO_DATA);
    expect(formatDataDate('soon')).toBe(NO_DATA);
  });

  it('formats money, rates, terms and dates', () => {
    expect(formatMoney(1234.56, 'МКД')).toBe('1.234,56 ден.');
    expect(formatOfferAmount(300000, 'ЕУР')).toBe('300.000 ЕУР');
    expect(formatRate(5.5)).toBe('5,50 %');
    expect(formatRate(5.596)).toBe('5,596 %');
    expect(formatMonths(1)).toBe('1 месец');
    expect(formatMonths(84)).toBe('84 месеци');
    expect(formatDataDate('2026-12-15T10:00:45.83')).toBe('15.12.2026');
  });
});
