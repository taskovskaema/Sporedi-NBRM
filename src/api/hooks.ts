import { useQuery } from '@tanstack/react-query';

import * as api from './comparisonApi';

export const useLoans = () => useQuery({ queryKey: ['loans'], queryFn: () => api.fetchLoans() });

export const useDeposits = () =>
  useQuery({ queryKey: ['deposits'], queryFn: () => api.fetchDeposits() });

export const useBanks = () => useQuery({ queryKey: ['banks'], queryFn: api.fetchBanks });

export const useCurrencies = () =>
  useQuery({ queryKey: ['currencies'], queryFn: api.fetchCurrencies });

export const useInterestRateTypes = () =>
  useQuery({ queryKey: ['interestRateTypes'], queryFn: api.fetchInterestRateTypes });

export const useLoanTypes = () =>
  useQuery({ queryKey: ['loanTypes'], queryFn: api.fetchLoanTypes });

export const useIncomeTypes = () =>
  useQuery({ queryKey: ['incomeTypes'], queryFn: api.fetchIncomeTypes });

export const useLoanDeadlines = () =>
  useQuery({ queryKey: ['loanDeadlines'], queryFn: api.fetchLoanDeadlines });

export const useDepositDeadlines = () =>
  useQuery({ queryKey: ['depositDeadlines'], queryFn: api.fetchDepositDeadlines });
