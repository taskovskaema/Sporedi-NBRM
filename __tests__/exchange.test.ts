import { convert, denarRate } from '@/exchange/convert';
import { fetchExchangeRates } from '@/exchange/exchangeApi';
import { flagOf } from '@/exchange/flags';
import { mapExchangeRates } from '@/exchange/mapExchangeRates';
import {
  chooseRateDate,
  isFutureDate,
  isListFor,
  rateDateOf,
  toDateKey,
  toDisplayDate,
} from '@/exchange/rateDate';
import type { ExchangeRate } from '@/exchange/types';
import { formatNumber } from '@/format/format';
import { mk } from '@/i18n/mk';

import rateFixture from './fixtures/exchangeRate.json';
import rangeFixture from './fixtures/exchangeRateRange.json';

const list = mapExchangeRates(rateFixture);
const rateOf = (code: string) => list?.rates.find((rate) => rate.code === code) as ExchangeRate;

describe('exchange rate mapper', () => {
  it('maps the published list', () => {
    expect(list?.date).toBe('2026-12-16T00:00:00');
    expect(list?.number).toBe(rateFixture[0]?.rBr);
    expect(list?.rates).toHaveLength(rateFixture.length);
    expect(rateOf('EUR')).toEqual({
      code: 'EUR',
      name: 'евро',
      country: 'ЕМУ',
      units: 1,
      middleRate: 61.6083,
    });
  });

  it('keeps only the latest date of a range', () => {
    const latest = mapExchangeRates(rangeFixture);
    expect(latest?.date).toBe('2026-12-14T00:00:00');
    expect(latest?.rates).toHaveLength(31);
  });

  it('skips rows without a rate and reports an empty list', () => {
    expect(mapExchangeRates([{ ...rateFixture[0], sreden: null }])?.rates).toEqual([]);
    expect(mapExchangeRates([])).toBeNull();
    expect(() => mapExchangeRates({})).toThrow();
  });
});

describe('conversion', () => {
  it('round-trips EUR to MKD and back', () => {
    const denars = convert(100, rateOf('EUR'), denarRate(mk));
    expect(formatNumber(denars, mk)).toBe('6.160,83');
    expect(convert(denars, denarRate(mk), rateOf('EUR'))).toBeCloseTo(100, 10);
  });

  it('crosses two currencies through the denar', () => {
    const expected = (100 * 61.6083) / 57.4008;
    expect(convert(100, rateOf('EUR'), rateOf('USD'))).toBeCloseTo(expected, 10);
  });

  it('respects the nominal units', () => {
    const perHundred = { ...rateOf('JPY'), units: 100, middleRate: 35.42 };
    expect(convert(1000, perHundred, denarRate(mk))).toBeCloseTo(354.2, 10);
  });
});

describe('rates for a chosen date', () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch');
  const respond = (status: number, body: unknown) =>
    ({ ok: status === 200, status, json: async () => body }) as Response;
  const today = new Date(2026, 11, 17, 15, 30);
  const requested = (call: number) => String(fetchMock.mock.calls[call]?.[0]);

  beforeEach(() => fetchMock.mockReset());
  afterAll(() => fetchMock.mockRestore());

  it('starts with today and follows the clock', () => {
    expect(rateDateOf(null, today)).toEqual(new Date(2026, 11, 17));
    expect(toDisplayDate(rateDateOf(null, today))).toBe('17.12.2026');
    expect(chooseRateDate(new Date(2026, 11, 17, 8), today)).toBeNull();
  });

  it('keeps a chosen past date as a whole day', () => {
    expect(chooseRateDate(new Date(2025, 11, 17, 22, 5), today)).toEqual(new Date(2025, 11, 17));
    expect(toDateKey(new Date(2025, 0, 5))).toBe('2025-01-05');
  });

  it('asks the service for exactly the chosen date', async () => {
    fetchMock.mockResolvedValueOnce(respond(200, rateFixture));
    const result = await fetchExchangeRates(new Date(2026, 11, 16), today);
    expect(requested(0)).toContain('StartDate=16.12.2026&EndDate=16.12.2026');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result && isListFor(result.date, new Date(2026, 11, 16))).toBe(true);
  });

  it('falls back to the latest list before a date without its own list', async () => {
    fetchMock
      .mockResolvedValueOnce(respond(404, {}))
      .mockResolvedValueOnce(respond(200, rangeFixture));
    const chosen = new Date(2026, 11, 15);
    const result = await fetchExchangeRates(chosen, today);
    expect(requested(0)).toContain('StartDate=15.12.2026&EndDate=15.12.2026');
    expect(requested(1)).toContain('StartDate=08.12.2026&EndDate=15.12.2026');
    expect(result?.date).toBe('2026-12-14T00:00:00');
    expect(result?.rates).toHaveLength(31);
    expect(isListFor(result?.date ?? '', chosen)).toBe(false);
  });

  it('treats an empty answer like a missing list', async () => {
    fetchMock
      .mockResolvedValueOnce(respond(200, []))
      .mockResolvedValueOnce(respond(200, rangeFixture));
    const result = await fetchExchangeRates(new Date(2026, 11, 15), today);
    expect(result?.date).toBe('2026-12-14T00:00:00');
  });

  it('reports no data instead of older rates when nothing was published', async () => {
    fetchMock.mockResolvedValueOnce(respond(404, {})).mockResolvedValueOnce(respond(404, {}));
    await expect(fetchExchangeRates(new Date(1990, 0, 1), today)).resolves.toBeNull();
    expect(requested(1)).toContain('StartDate=25.12.1989&EndDate=01.01.1990');
  });

  it('blocks future dates without asking the service', async () => {
    const tomorrow = new Date(2026, 11, 18);
    expect(isFutureDate(tomorrow, today)).toBe(true);
    expect(isFutureDate(new Date(2026, 11, 17, 23, 59), today)).toBe(false);
    expect(chooseRateDate(tomorrow, today)).toBeNull();
    await expect(fetchExchangeRates(tomorrow, today)).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('does not hide server errors', async () => {
    fetchMock.mockResolvedValueOnce(respond(500, {}));
    await expect(fetchExchangeRates(new Date(2026, 11, 16), today)).rejects.toThrow('500');
  });
});

describe('currency flags', () => {
  it('shows a flag for every currency of the published list', () => {
    for (const { code } of list?.rates ?? []) {
      expect([code, flagOf(code)]).not.toEqual([code, null]);
    }
  });

  it('uses the EU flag for the euro and North Macedonia for the denar', () => {
    expect(flagOf('EUR')).toBe('🇪🇺');
    expect(flagOf('MKD')).toBe('🇲🇰');
    expect(flagOf('USD')).toBe('🇺🇸');
  });

  it('has no flag for a currency without a clear country', () => {
    expect(flagOf('XBA')).toBeNull();
    expect(flagOf('XDR')).toBeNull();
    expect(flagOf('ABC')).toBeNull();
  });
});
