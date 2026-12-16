import { ApiError, isRecord, toNumber, toPositive, toText, type RawRecord } from '@/api/parse';

import type { ExchangeRate, ExchangeRateList } from './types';

function mapRate(raw: RawRecord): ExchangeRate | null {
  const code = toText(raw.oznaka);
  const units = toPositive(raw.nomin);
  const middleRate = toPositive(raw.sreden);
  if (code === null || units === null || middleRate === null) {
    return null;
  }
  return { code, units, middleRate, name: toText(raw.nazivMak), country: toText(raw.drzava) };
}

export function mapExchangeRates(payload: unknown): ExchangeRateList | null {
  if (!Array.isArray(payload)) {
    throw new ApiError('The exchange rate service did not return a list');
  }
  const rows = payload.filter(isRecord);
  const dates = rows.map(({ datum }) => toText(datum)).filter((date) => date !== null);
  const latest = dates.sort().at(-1);
  if (latest === undefined) {
    return null;
  }
  const current = rows.filter(({ datum }) => toText(datum) === latest);
  return {
    date: latest,
    number: toNumber(current[0]?.rBr),
    rates: current.map(mapRate).filter((rate) => rate !== null),
  };
}
