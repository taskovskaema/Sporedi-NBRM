export const NO_DATA = 'Нема податок';
export const NO_INFORMATION = 'Нема наведени информации';

const MAX_PLAIN_VALUE = 1e21;

function groupThousands(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatNumber(value: number | null, fractionDigits = 2): string {
  if (value === null || !Number.isFinite(value) || Math.abs(value) >= MAX_PLAIN_VALUE) {
    return NO_DATA;
  }
  const corrected = Number(`${Math.round(Number(`${Math.abs(value)}e${fractionDigits}`))}e-${fractionDigits}`);
  const magnitude = Number.isFinite(corrected) ? corrected : Math.abs(value);
  const [whole = '0', fraction] = magnitude.toFixed(fractionDigits).split('.');
  const sign = value < 0 && magnitude > 0 ? '−' : '';
  return `${sign}${groupThousands(whole)}${fraction ? `,${fraction}` : ''}`;
}

const currencyLabels: Readonly<Record<string, string>> = {
  МКД: 'ден.',
  ЕУР: 'ЕУР',
  УСД: 'УСД',
};

export function formatMoney(
  value: number | null,
  currency: string | null,
  fractionDigits = 2,
): string {
  const amount = formatNumber(value, fractionDigits);
  if (amount === NO_DATA || currency === null) {
    return amount;
  }
  return `${amount} ${currencyLabels[currency] ?? currency}`;
}

export function formatOfferAmount(value: number | null, currency: string | null): string {
  return formatMoney(value, currency, value !== null && Number.isInteger(value) ? 0 : 2);
}

export function formatRate(value: number | null): string {
  if (value === null) {
    return NO_DATA;
  }
  const digits = Number(value.toFixed(2)) === value ? 2 : 3;
  return `${formatNumber(value, digits)} %`;
}

export function formatMonths(months: number | null): string {
  if (months === null) {
    return NO_DATA;
  }
  const singular = months % 10 === 1 && months % 100 !== 11;
  return `${months} ${singular ? 'месец' : 'месеци'}`;
}

export function formatDataDate(timestamp: string | null): string {
  const match = timestamp?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return match ? `${match[3]}.${match[2]}.${match[1]}` : NO_DATA;
}

const pad = (value: number) => String(value).padStart(2, '0');

export function formatDateTime(epochMs: number): string {
  const date = new Date(epochMs);
  const day = `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`;
  return `${day} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
