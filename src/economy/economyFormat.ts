import { formatNumber } from '@/format/format';
import type { Texts } from '@/i18n/language';

export const percent = (value: number, t: Texts, digits = 2): string => `${formatNumber(value, t, digits)} %`;

export function monthLabel(month: string, t: Texts, short = false): string {
  const [year = '', index = '1'] = month.split('-');
  const names = short ? t.monthShortNames : t.monthNames;
  const name = names[Number(index) - 1] ?? index;
  return short ? name : `${name} ${year}`;
}

export function isoDate(iso: string): string {
  const [year = '', month = '', day = ''] = iso.split('-');
  return `${day}.${month}.${year}`;
}
