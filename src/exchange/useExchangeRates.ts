import { useQuery } from '@tanstack/react-query';

import { fetchExchangeRates } from './exchangeApi';

export const useExchangeRates = () =>
  useQuery({ queryKey: ['exchangeRates'], queryFn: () => fetchExchangeRates() });
