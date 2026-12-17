import type { Texts } from '@/i18n/language';

const MAX_PLAIN_VALUE = 1e21;
export const DENAR = 'МКД';

function groupThousands(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatNumber(value: number | null, t: Texts, fractionDigits = 2): string {
  if (value === null || !Number.isFinite(value) || Math.abs(value) >= MAX_PLAIN_VALUE) {
    return t.noData;
  }
  const corrected = Number(`${Math.round(Number(`${Math.abs(value)}e${fractionDigits}`))}e-${fractionDigits}`);
  const magnitude = Number.isFinite(corrected) ? corrected : Math.abs(value);
  const [whole = '0', fraction] = magnitude.toFixed(fractionDigits).split('.');
  const sign = value < 0 && magnitude > 0 ? '−' : '';
  return `${sign}${groupThousands(whole)}${fraction ? `,${fraction}` : ''}`;
}

export function formatMoney(
  value: number | null,
  currency: string | null,
  t: Texts,
  fractionDigits = 2,
): string {
  const amount = formatNumber(value, t, fractionDigits);
  if (amount === t.noData || currency === null) {
    return amount;
  }
  return `${amount} ${currency === DENAR ? t.denar : currency}`;
}

export function formatOfferAmount(value: number | null, currency: string | null, t: Texts): string {
  return formatMoney(value, currency, t, value !== null && Number.isInteger(value) ? 0 : 2);
}

export function formatRate(value: number | null, t: Texts): string {
  if (value === null) {
    return t.noData;
  }
  const digits = Number(value.toFixed(2)) === value ? 2 : 3;
  return `${formatNumber(value, t, digits)} %`;
}

export const formatMonths = (months: number | null, t: Texts): string =>
  months === null ? t.noData : t.months(months);

export function formatDataDate(timestamp: string | null, t: Texts): string {
  const match = timestamp?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return match ? `${match[3]}.${match[2]}.${match[1]}` : t.noData;
}

const pad = (value: number) => String(value).padStart(2, '0');

export function formatDateTime(epochMs: number): string {
  const date = new Date(epochMs);
  const day = `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`;
  return `${day} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export const breakAfterHyphens = (text: string): string => text.replace(/-(?=\S)/g, '-​');
