import { requestJson } from '@/api/http';

import type { RatePoint } from './economyData';

const BASE_URL = 'https://nbstat.nbrm.mk:443/api/v1/mk/';
const TABLE_PATH = ['MS i KS', 'KS', 'Pondirani KS, vremenska serija (mesecni podatoci, od 2005 godina)']
  .map(encodeURIComponent)
  .join('/');
export const TOTAL_ENDPOINT = `${BASE_URL}${TABLE_PATH}/1_PrimeniDepozitiDadeniKreditiMesecniMK.px`;
export const NEW_ENDPOINT = `${BASE_URL}${TABLE_PATH}/2_NovoprimeniDepozitiIKreditiMesecniMK.px`;

export const RATE_MONTHS = 60;
const ITEM_CODE = 'Ставка';
const MONTH_CODE = 'Месец';
const TOTAL_ITEMS = ['0', '1'];
const MONTH_NAMES = [
  'јануари',
  'февруари',
  'март',
  'април',
  'мај',
  'јуни',
  'јули',
  'август',
  'септември',
  'октомври',
  'ноември',
  'декември',
];

type Request = (url: string, init?: RequestInit) => Promise<unknown>;
type Dimension = { code: string; values: string[]; valueTexts: string[] };
type SeriesPoint = { month: string; loan: number; deposit: number };

export function toMonth(label: string): string | null {
  const text = label.trim().toLowerCase();
  const yearFirst = text.match(/^(\d{4})[-.mм/\s]+(\d{1,2})\.?$/i);
  if (yearFirst && Number(yearFirst[2]) >= 1 && Number(yearFirst[2]) <= 12) {
    return `${yearFirst[1]}-${(yearFirst[2] ?? '').padStart(2, '0')}`;
  }
  const monthFirst = text.match(/^(\d{1,2})[-./\s]+(\d{4})\.?$/);
  if (monthFirst && Number(monthFirst[1]) >= 1 && Number(monthFirst[1]) <= 12) {
    return `${monthFirst[2]}-${(monthFirst[1] ?? '').padStart(2, '0')}`;
  }
  const year = text.match(/\b(20\d{2})\b/);
  const monthIndex = MONTH_NAMES.findIndex((name) => text.includes(name));
  return year && monthIndex >= 0 ? `${year[1]}-${String(monthIndex + 1).padStart(2, '0')}` : null;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

function readDimensions(payload: unknown): Dimension[] {
  if (!isRecord(payload) || !Array.isArray(payload.variables)) {
    throw new Error('NBStat: unexpected metadata');
  }
  return payload.variables.filter(
    (item): item is Dimension =>
      isRecord(item) &&
      typeof item.code === 'string' &&
      isStringArray(item.values) &&
      isStringArray(item.valueTexts),
  );
}

export function nextMonth(month: string): string {
  const [year = 0, index = 1] = month.split('-').map(Number);
  return new Date(Date.UTC(year, index, 1)).toISOString().slice(0, 7);
}

export function parseSeries(
  payload: unknown,
  months: readonly { code: string; month: string }[],
  loanCode: string,
  depositCode: string,
): SeriesPoint[] {
  if (!isRecord(payload) || !Array.isArray(payload.columns) || !Array.isArray(payload.data)) {
    throw new Error('NBStat: unexpected data');
  }
  const keys = payload.columns.filter(
    (column): column is { code: string; type: string } =>
      isRecord(column) && typeof column.code === 'string' && (column.type === 'd' || column.type === 't'),
  );
  const itemIndex = keys.findIndex(({ code }) => code === ITEM_CODE);
  const monthIndex = keys.findIndex(({ code }) => code === MONTH_CODE);
  if (itemIndex < 0 || monthIndex < 0) {
    throw new Error('NBStat: unexpected columns');
  }
  const monthByCode = new Map(months.map(({ code, month }) => [code, month]));
  const byMonth = new Map<string, { loan?: number; deposit?: number }>();
  for (const row of payload.data) {
    if (!isRecord(row) || !isStringArray(row.key) || !isStringArray(row.values)) {
      continue;
    }
    const month = monthByCode.get(row.key[monthIndex] ?? '');
    const raw = row.values[0] ?? '';
    const rate = raw.trim() === '' ? Number.NaN : Number(raw.replace(',', '.'));
    if (!month || !Number.isFinite(rate)) {
      continue;
    }
    const entry = byMonth.get(month) ?? {};
    if (row.key[itemIndex] === loanCode) {
      entry.loan = rate;
    } else if (row.key[itemIndex] === depositCode) {
      entry.deposit = rate;
    }
    byMonth.set(month, entry);
  }
  return months.map(({ month }) => {
    const entry = byMonth.get(month);
    if (entry?.loan === undefined || entry.deposit === undefined) {
      throw new Error(`NBStat: missing rate ${month}`);
    }
    return { month, loan: entry.loan, deposit: entry.deposit };
  });
}

async function fetchTable(url: string, request: Request): Promise<SeriesPoint[]> {
  const dimensions = readDimensions(await request(url));
  const item = dimensions.find(({ code }) => code === ITEM_CODE);
  const date = dimensions.find(({ code }) => code === MONTH_CODE);
  if (!item || !date) {
    throw new Error('NBStat: unexpected dimensions');
  }
  const labels = TOTAL_ITEMS.map((code) => ({
    code,
    label: (item.valueTexts[item.values.indexOf(code)] ?? '').toLowerCase(),
  }));
  const loan = labels.find(({ label }) => label.includes('кредит') && !label.includes('депозит'));
  const deposit = labels.find(({ label }) => label.includes('депозит') && !label.includes('кредит'));
  if (!loan || !deposit) {
    throw new Error('NBStat: unexpected items');
  }
  const months = date.values
    .map((code, index) => ({ code, month: toMonth(date.valueTexts[index] ?? '') }))
    .filter((entry): entry is { code: string; month: string } => entry.month !== null)
    .sort((first, second) => first.month.localeCompare(second.month))
    .slice(-RATE_MONTHS);
  if (months.length !== RATE_MONTHS) {
    throw new Error('NBStat: not enough months');
  }
  const payload = await request(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: [
        { code: item.code, selection: { filter: 'item', values: [loan.code, deposit.code] } },
        { code: date.code, selection: { filter: 'item', values: months.map(({ code }) => code) } },
      ],
      response: { format: 'json' },
    }),
  });
  return parseSeries(payload, months, loan.code, deposit.code);
}

export function combineSeries(total: readonly SeriesPoint[], fresh: readonly SeriesPoint[]): RatePoint[] {
  if (total.length !== fresh.length || total.some((point, index) => point.month !== fresh[index]?.month)) {
    throw new Error('NBStat: series dates differ');
  }
  const rates = total.map((point, index) => ({
    month: point.month,
    totalLoan: point.loan,
    totalDeposit: point.deposit,
    newLoan: fresh[index]?.loan ?? Number.NaN,
    newDeposit: fresh[index]?.deposit ?? Number.NaN,
  }));
  rates.forEach((point, index) => {
    const previous = rates[index - 1];
    if (previous && point.month !== nextMonth(previous.month)) {
      throw new Error('NBStat: missing month');
    }
  });
  return rates;
}

export async function fetchNbstatRates(request: Request = requestJson): Promise<RatePoint[]> {
  const [total, fresh] = await Promise.all([
    fetchTable(TOTAL_ENDPOINT, request),
    fetchTable(NEW_ENDPOINT, request),
  ]);
  return combineSeries(total, fresh);
}
