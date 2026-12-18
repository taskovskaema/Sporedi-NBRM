import {
  calculatePrices,
  currentProjections,
  effectiveYears,
  monthDistance,
  quarterOf,
  SNAPSHOT,
} from '@/economy/economyData';
import { isoDate, monthLabel, percent } from '@/economy/economyFormat';
import { combineSeries, fetchNbstatRates, NEW_ENDPOINT, toMonth, TOTAL_ENDPOINT } from '@/economy/nbstatApi';
import { en } from '@/i18n/en';
import { mk } from '@/i18n/mk';

import newData from './fixtures/nbstatNewData.json';
import newMeta from './fixtures/nbstatNewMeta.json';
import totalData from './fixtures/nbstatTotalData.json';
import totalMeta from './fixtures/nbstatTotalMeta.json';

const fixtureRequest = (url: string, init?: RequestInit): Promise<unknown> => {
  const isPost = init?.method === 'POST';
  if (url === TOTAL_ENDPOINT) {
    return Promise.resolve(isPost ? totalData : totalMeta);
  }
  if (url === NEW_ENDPOINT) {
    return Promise.resolve(isPost ? newData : newMeta);
  }
  return Promise.reject(new Error(`unexpected ${url}`));
};

describe('economic indicators snapshot (checked against NBRM on 18.12.2026)', () => {
  it('holds the quarterly year-on-year inflation from row 11 of the NBRM workbook', () => {
    expect(SNAPSHOT.quarterly).toEqual([
      { month: '2025-12', rate: 4.2079580099588 },
      { month: '2026-03', rate: 3.7 },
      { month: '2026-06', rate: 4.6 },
      { month: '2026-09', rate: 2.5 },
    ]);
  });

  it('holds the annual averages 2020-2025 from row 15 and the November 2026 projections', () => {
    expect(SNAPSHOT.annual.map(({ year, rate }) => [year, rate])).toEqual([
      [2020, 1.2],
      [2021, 3.2],
      [2022, 14.2],
      [2023, 9.4],
      [2024, 3.5],
      [2025, 4.1],
    ]);
    expect(currentProjections(SNAPSHOT).map(({ year, rate }) => [year, rate])).toEqual([
      [2026, 3.6],
      [2027, 3.4],
      [2028, 2.2],
      [2029, 2.0],
    ]);
    expect(SNAPSHOT.baseRate).toBe(4.25);
  });

  it('has 60 continuous months of NBStat rates ending in October 2026', () => {
    expect(SNAPSHOT.rates).toHaveLength(60);
    expect(SNAPSHOT.rates[0]?.month).toBe('2021-11');
    SNAPSHOT.rates.slice(1).forEach((point, index) => {
      expect(monthDistance(SNAPSHOT.rates[index]?.month ?? '', point.month)).toBe(1);
    });
    expect(SNAPSHOT.rates.slice(-3)).toEqual([
      { month: '2026-08', totalLoan: 4.67, totalDeposit: 2.18, newLoan: 4.7, newDeposit: 2.72 },
      { month: '2026-09', totalLoan: 4.68, totalDeposit: 2.19, newLoan: 4.94, newDeposit: 2.7 },
      { month: '2026-10', totalLoan: 4.67, totalDeposit: 2.23, newLoan: 4.65, newDeposit: 3.11 },
    ]);
  });
});

describe('inflation calculator', () => {
  it('compounds 1.000 denars from 2026 to 2029 with the projections to about 1.078', () => {
    const rows = calculatePrices(SNAPSHOT, 1000, 2026, 2029);
    expect(rows?.map(({ year }) => year)).toEqual([2026, 2027, 2028, 2029]);
    expect(rows?.at(-1)?.amount).toBeCloseTo(1000 * 1.034 * 1.022 * 1.02, 10);
    expect(Math.round(rows?.at(-1)?.amount ?? 0)).toBe(1078);
    expect(rows?.[0]).toEqual({ year: 2026, amount: 1000, change: 0, kind: 'base' });
    expect(rows?.at(-1)?.kind).toBe('forecast');
  });

  it('uses actual averages for past years and never invents a missing year', () => {
    const past = calculatePrices(SNAPSHOT, 1000, 2021, 2023);
    expect(past?.at(-1)?.amount).toBeCloseTo(1000 * 1.142 * 1.094, 10);
    expect(past?.at(-1)?.kind).toBe('actual');
    expect(calculatePrices(SNAPSHOT, 1000, 2026, 2030)).toBeNull();
    expect(calculatePrices(SNAPSHOT, 1000, 2019, 2021)).toBeNull();
    expect(calculatePrices(SNAPSHOT, 1000, 2027, 2027)).toBeNull();
    expect(calculatePrices(SNAPSHOT, Number.NaN, 2026, 2027)).toBeNull();
    expect(calculatePrices(SNAPSHOT, -1, 2026, 2027)).toBeNull();
  });

  it('lets an actual year replace a projection for the same year', () => {
    const years = effectiveYears({
      annual: [{ year: 2026, rate: 3.0, kind: 'actual' }],
      projections: SNAPSHOT.projections,
    });
    expect(years.find(({ year }) => year === 2026)).toEqual({ year: 2026, rate: 3.0, kind: 'actual' });
  });
});

describe('NBStat interest rates', () => {
  it('reads the saved real NBStat responses into the same 60 months as the snapshot', async () => {
    await expect(fetchNbstatRates(fixtureRequest)).resolves.toEqual(SNAPSHOT.rates);
  });

  it('reads NBStat month labels', () => {
    expect(toMonth('2026М10')).toBe('2026-10');
    expect(toMonth('2026M01')).toBe('2026-01');
    expect(toMonth('10.2026')).toBe('2026-10');
    expect(toMonth('октомври 2026')).toBe('2026-10');
    expect(toMonth('2026М13')).toBeNull();
  });

  it('rejects series with a missing month or different dates', () => {
    const point = (month: string) => ({ month, loan: 1, deposit: 1 });
    expect(() => combineSeries([point('2026-08'), point('2026-10')], [point('2026-08'), point('2026-10')])).toThrow(
      'missing month',
    );
    expect(() => combineSeries([point('2026-09')], [point('2026-10')])).toThrow('series dates differ');
  });

  it('rejects a response without the expected columns', async () => {
    const broken = (url: string, init?: RequestInit) =>
      init?.method === 'POST' ? Promise.resolve({ columns: [], data: [] }) : fixtureRequest(url, init);
    await expect(fetchNbstatRates(broken)).rejects.toThrow('unexpected columns');
  });
});

describe('labels', () => {
  it('formats months, quarters, dates and percentages in both languages', () => {
    expect(monthLabel('2026-10', mk)).toBe('октомври 2026');
    expect(monthLabel('2026-10', en, true)).toBe('Oct');
    expect(quarterOf('2026-09')).toBe(3);
    expect(mk.quarterLabel(3, '2026')).toBe('Кв. 3 · 2026');
    expect(en.quarterLabel(3, '2026')).toBe('Q3 · 2026');
    expect(isoDate('2026-12-18')).toBe('18.12.2026');
    expect(percent(4.25, mk)).toBe('4,25 %');
  });
});

describe('inflation calculator defaults', () => {
  it('starts with 1.000 denars from the current year to the last projected year', () => {
    const { defaultInflationInput } = jest.requireActual<typeof import('@/economy/economyData')>(
      '@/economy/economyData',
    );
    const snapshot = {
      annual: [{ year: 2025, rate: 4.1, kind: 'actual' as const }],
      projections: [
        { year: 2026, rate: 3.6, kind: 'forecast' as const },
        { year: 2027, rate: 3.4, kind: 'forecast' as const },
        { year: 2028, rate: 2.2, kind: 'forecast' as const },
      ],
    };
    expect(defaultInflationInput(snapshot, new Date('2026-12-18'))).toEqual({ amount: '1000', from: 2026, to: 2028 });
  });
});
