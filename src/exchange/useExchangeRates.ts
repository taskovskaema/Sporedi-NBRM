import { useQuery } from '@tanstack/react-query';

import { doNotStore } from '@/api/queryCache';

import { fetchExchangeRates } from './exchangeApi';
import { toDateKey } from './rateDate';

export const useExchangeRates = (chosenDate: Date | null) =>
  useQuery({
    queryKey: chosenDate ? ['exchangeRates', toDateKey(chosenDate)] : ['exchangeRates'],
    queryFn: () => fetchExchangeRates(chosenDate ?? new Date()),
    staleTime: chosenDate ? Infinity : undefined,
    meta: chosenDate ? doNotStore : undefined,
  });
