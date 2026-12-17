import { convert, denarRate } from '@/exchange/convert';
import { fetchExchangeRates } from '@/exchange/exchangeApi';
import { flagOf } from '@/exchange/flags';
import { mapExchangeRates } from '@/exchange/mapExchangeRates';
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

describe('weekend and holiday fallback', () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch');
  const respond = (status: number, body: unknown) =>
    ({ ok: status === 200, status, json: async () => body }) as Response;

  afterAll(() => fetchMock.mockRestore());

  it('asks for the last seven days when today has no list', async () => {
    fetchMock
      .mockResolvedValueOnce(respond(404, {}))
      .mockResolvedValueOnce(respond(200, rangeFixture));
    const result = await fetchExchangeRates(new Date(2026, 11, 19));
    expect(result.date).toBe('2026-12-14T00:00:00');
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain(
      'StartDate=19.12.2026&EndDate=19.12.2026',
    );
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain(
      'StartDate=12.12.2026&EndDate=19.12.2026',
    );
  });

  it('does not hide server errors', async () => {
    fetchMock.mockResolvedValueOnce(respond(500, {}));
    await expect(fetchExchangeRates(new Date(2026, 11, 16))).rejects.toThrow('500');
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
