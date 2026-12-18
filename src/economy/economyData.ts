export type QuarterPoint = { month: string; rate: number };
export type YearPoint = { year: number; rate: number; kind: 'actual' | 'forecast' };
export type RatePoint = {
  month: string;
  totalLoan: number;
  totalDeposit: number;
  newLoan: number;
  newDeposit: number;
};

export type EconomySnapshot = {
  checkedOn: string;
  quarterly: readonly QuarterPoint[];
  annual: readonly YearPoint[];
  projections: readonly YearPoint[];
  projectionsPublished: string;
  baseRate: number;
  rates: readonly RatePoint[];
};

export const INFLATION_SOURCE_URL =
  'https://www.nbrm.mk/content/statistika/pokazateli/Osnovni_makroek_indikatori_mak.xlsx';
export const PROJECTIONS_SOURCE_URL =
  'https://www.nbrm.mk/content/MPI%20publikacii/Makroekonomski_proekcii_noemvri_2026.pdf';
export const BASE_RATE_SOURCE_URL = 'https://www.nbrm.mk/pocetna.nspx';
export const NBSTAT_SOURCE_URL = 'https://nbstat.nbrm.mk/pxweb/mk/';

const rateRows: readonly (readonly [string, number, number, number, number])[] = [
  ['2021-11', 4.42, 0.76, 3.76, 0.77],
  ['2021-12', 4.37, 0.74, 3.61, 0.71],
  ['2022-01', 4.35, 0.71, 3.84, 0.53],
  ['2022-02', 4.33, 0.71, 3.94, 0.56],
  ['2022-03', 4.3, 0.7, 3.75, 0.68],
  ['2022-04', 4.3, 0.68, 3.98, 0.62],
  ['2022-05', 4.28, 0.67, 3.97, 0.76],
  ['2022-06', 4.27, 0.67, 3.99, 0.98],
  ['2022-07', 4.33, 0.67, 4.01, 0.84],
  ['2022-08', 4.34, 0.69, 4.04, 0.92],
  ['2022-09', 4.35, 0.7, 4.09, 1.07],
  ['2022-10', 4.4, 0.74, 4.44, 1.5],
  ['2022-11', 4.41, 0.77, 4.49, 1.27],
  ['2022-12', 4.44, 0.86, 4.83, 1.34],
  ['2023-01', 4.98, 0.93, 5.05, 1.51],
  ['2023-02', 5, 1, 5.2, 1.71],
  ['2023-03', 5.04, 1.11, 5.26, 2.04],
  ['2023-04', 5.08, 1.17, 5.44, 2.25],
  ['2023-05', 5.09, 1.22, 5.32, 1.93],
  ['2023-06', 5.12, 1.4, 5.26, 2.69],
  ['2023-07', 5.49, 1.5, 5.57, 2.22],
  ['2023-08', 5.49, 1.55, 5.53, 2.18],
  ['2023-09', 5.49, 1.59, 5.49, 2.15],
  ['2023-10', 5.49, 1.67, 5.55, 2.32],
  ['2023-11', 5.48, 1.74, 5.38, 2.28],
  ['2023-12', 5.47, 1.79, 5.21, 2.38],
  ['2024-01', 5.55, 1.72, 5.22, 2.22],
  ['2024-02', 5.52, 1.76, 5.35, 2.32],
  ['2024-03', 5.5, 1.8, 4.98, 2.46],
  ['2024-04', 5.51, 1.82, 5.47, 2.55],
  ['2024-05', 5.49, 1.86, 5.19, 2.38],
  ['2024-06', 5.47, 1.88, 5.08, 2.52],
  ['2024-07', 5.46, 1.93, 5.12, 2.76],
  ['2024-08', 5.44, 1.96, 5.04, 2.44],
  ['2024-09', 5.41, 2.01, 4.98, 2.6],
  ['2024-10', 5.38, 2.07, 4.81, 2.84],
  ['2024-11', 5.36, 2.12, 4.82, 2.8],
  ['2024-12', 5.3, 2.17, 4.42, 2.78],
  ['2025-01', 5.21, 2.18, 4.7, 2.48],
  ['2025-02', 5.18, 2.19, 4.63, 2.41],
  ['2025-03', 5.15, 2.18, 4.26, 2.24],
  ['2025-04', 5.11, 2.2, 3.87, 2.34],
  ['2025-05', 5.06, 2.21, 4.72, 2.32],
  ['2025-06', 5.03, 2.2, 4.42, 2.35],
  ['2025-07', 4.91, 2.21, 4.42, 2.35],
  ['2025-08', 4.9, 2.19, 4.48, 2.06],
  ['2025-09', 4.85, 2.2, 4.47, 2.24],
  ['2025-10', 4.82, 2.2, 4.49, 2.34],
  ['2025-11', 4.8, 2.18, 4.54, 2.27],
  ['2025-12', 4.76, 2.21, 4.25, 2.37],
  ['2026-01', 4.73, 2.2, 4.47, 2.33],
  ['2026-02', 4.73, 2.19, 4.69, 2.41],
  ['2026-03', 4.7, 2.18, 4.41, 2.3],
  ['2026-04', 4.7, 2.16, 4.57, 2.43],
  ['2026-05', 4.69, 2.17, 4.42, 2.22],
  ['2026-06', 4.67, 2.17, 4.38, 2.54],
  ['2026-07', 4.68, 2.18, 4.44, 2.42],
  ['2026-08', 4.67, 2.18, 4.7, 2.72],
  ['2026-09', 4.68, 2.19, 4.94, 2.7],
  ['2026-10', 4.67, 2.23, 4.65, 3.11],
];

export const SNAPSHOT: EconomySnapshot = {
  checkedOn: '2026-12-18',
  quarterly: [
    { month: '2025-12', rate: 4.2079580099588 },
    { month: '2026-03', rate: 3.7 },
    { month: '2026-06', rate: 4.6 },
    { month: '2026-09', rate: 2.5 },
  ],
  annual: [1.2, 3.2, 14.2, 9.4, 3.5, 4.1].map((rate, index) => ({
    year: 2020 + index,
    rate,
    kind: 'actual' as const,
  })),
  projections: [3.6, 3.4, 2.2, 2.0].map((rate, index) => ({
    year: 2026 + index,
    rate,
    kind: 'forecast' as const,
  })),
  projectionsPublished: '2026-11',
  baseRate: 4.25,
  rates: rateRows.map(([month, totalLoan, totalDeposit, newLoan, newDeposit]) => ({
    month,
    totalLoan,
    totalDeposit,
    newLoan,
    newDeposit,
  })),
};

export function monthDistance(from: string, to: string): number {
  const [fromYear = 0, fromMonth = 0] = from.split('-').map(Number);
  const [toYear = 0, toMonth = 0] = to.split('-').map(Number);
  return (toYear - fromYear) * 12 + toMonth - fromMonth;
}

export const quarterOf = (month: string): number => Math.ceil(Number(month.slice(5, 7)) / 3);

export function effectiveYears(snapshot: Pick<EconomySnapshot, 'annual' | 'projections'>): YearPoint[] {
  const byYear = new Map<number, YearPoint>();
  snapshot.projections.forEach((point) => byYear.set(point.year, { ...point, kind: 'forecast' }));
  snapshot.annual.forEach((point) => byYear.set(point.year, { ...point, kind: 'actual' }));
  return [...byYear.values()].sort((first, second) => first.year - second.year);
}

export function currentProjections(snapshot: Pick<EconomySnapshot, 'annual' | 'projections'>): YearPoint[] {
  const lastActual = Math.max(-Infinity, ...snapshot.annual.map(({ year }) => year));
  return effectiveYears(snapshot).filter(({ kind, year }) => kind === 'forecast' && year > lastActual);
}

export type PriceRow = {
  year: number;
  amount: number;
  change: number;
  kind: 'base' | 'actual' | 'forecast';
  rate?: number;
};

export const MAX_PRICE_AMOUNT = 1e9;

export function calculatePrices(
  snapshot: Pick<EconomySnapshot, 'annual' | 'projections'>,
  amount: number,
  from: number,
  to: number,
): PriceRow[] | null {
  if (
    !Number.isFinite(amount) ||
    amount < 0 ||
    amount > MAX_PRICE_AMOUNT ||
    !Number.isInteger(from) ||
    !Number.isInteger(to) ||
    from >= to
  ) {
    return null;
  }
  const years = new Map(effectiveYears(snapshot).map((point) => [point.year, point]));
  if (!years.has(from) || !years.has(to)) {
    return null;
  }
  const rows: PriceRow[] = [{ year: from, amount, change: 0, kind: 'base' }];
  let value = amount;
  for (let year = from + 1; year <= to; year += 1) {
    const point = years.get(year);
    if (!point || !Number.isFinite(point.rate) || point.rate <= -100) {
      return null;
    }
    value *= 1 + point.rate / 100;
    rows.push({ year, amount: value, change: value - amount, kind: point.kind, rate: point.rate });
  }
  return rows;
}

export type InflationInput = { amount: string; from: number; to: number };

export function defaultInflationInput(
  snapshot: Pick<EconomySnapshot, 'annual' | 'projections'>,
  today: Date = new Date(),
): InflationInput {
  const years = effectiveYears(snapshot).map(({ year }) => year);
  const last = years[years.length - 1] ?? today.getFullYear();
  const current = today.getFullYear();
  const from = years.includes(current) && current < last ? current : (years[years.length - 2] ?? current);
  return { amount: '1000', from, to: last };
}
