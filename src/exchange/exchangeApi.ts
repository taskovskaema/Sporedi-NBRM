import { requestJson } from '@/api/http';
import { ApiError } from '@/api/parse';

import { mapExchangeRates } from './mapExchangeRates';
import { isFutureDate, toQueryDate } from './rateDate';
import type { ExchangeRateList } from './types';

const SERVICE_URL = 'https://www.nbrm.mk/KLServiceNOV/GetExchangeRate';
const FALLBACK_DAYS = 7;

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

export async function fetchExchangeRates(
  date: Date,
  today: Date = new Date(),
): Promise<ExchangeRateList | null> {
  if (isFutureDate(date, today)) {
    return null;
  }
  const exact = await fetchRange(date, date);
  if (exact) {
    return exact;
  }
  const start = new Date(date);
  start.setDate(start.getDate() - FALLBACK_DAYS);
  return fetchRange(start, date);
}
