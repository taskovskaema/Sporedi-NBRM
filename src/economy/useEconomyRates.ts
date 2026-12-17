import { useQuery } from '@tanstack/react-query';

import { SNAPSHOT, type RatePoint } from './economyData';
import { fetchNbstatRates } from './nbstatApi';

const DAY_MS = 24 * 60 * 60 * 1000;

export type EconomyRates = {
  rates: readonly RatePoint[];
  source: 'live' | 'snapshot';
  updatedAt: number;
  isPending: boolean;
};

export function useEconomyRates(): EconomyRates {
  const query = useQuery({
    queryKey: ['nbstatRates'],
    queryFn: () => fetchNbstatRates(),
    staleTime: DAY_MS,
    retry: 1,
  });
  if (query.data && query.data.length > 0) {
    return { rates: query.data, source: 'live', updatedAt: query.dataUpdatedAt, isPending: false };
  }
  return { rates: SNAPSHOT.rates, source: 'snapshot', updatedAt: 0, isPending: query.isPending };
}
