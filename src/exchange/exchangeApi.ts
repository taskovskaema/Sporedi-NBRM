import { requestJson } from '@/api/http';
import { ApiError } from '@/api/parse';

import { mapExchangeRates } from './mapExchangeRates';
import type { ExchangeRateList } from './types';

const SERVICE_URL = 'https://www.nbrm.mk/KLServiceNOV/GetExchangeRate';
const FALLBACK_DAYS = 7;

const pad = (value: number) => String(value).padStart(2, '0');

const toQueryDate = (date: Date) =>
  `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`;

async function fetchRange(start: Date, end: Date): Promise<ExchangeRateList | null> {
  const query = `StartDate=${toQueryDate(start)}&EndDate=${toQueryDate(end)}&format=json`;
  try {
    return mapExchangeRates(await requestJson(`${SERVICE_URL}?${query}`));
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function fetchExchangeRates(today = new Date()): Promise<ExchangeRateList> {
  const current = await fetchRange(today, today);
  if (current) {
    return current;
  }
  const start = new Date(today);
  start.setDate(start.getDate() - FALLBACK_DAYS);
  const latest = await fetchRange(start, today);
  if (!latest) {
    throw new ApiError('No exchange rates were published in the last days');
  }
  return latest;
}
