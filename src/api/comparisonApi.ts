import { requestJson } from './http';
import {
  mapBank,
  mapBanks,
  mapCurrencies,
  mapDepositDeadlines,
  mapDeposits,
  mapIncomeTypes,
  mapInterestRateTypes,
  mapLoanDeadlines,
  mapLoans,
  mapLoanTypes,
} from './mappers';
import type { OfferFilter } from './types';

const BASE_URL = 'https://sporedi.nbrm.mk/to/api/public/';

const get = (path: string) => requestJson(`${BASE_URL}${path}`);

const post = (path: string, filter: OfferFilter = {}) =>
  requestJson(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(filter),
  });

export const fetchLoanDeadlines = async () => mapLoanDeadlines(await get('loanDeadlineMonths'));
export const fetchDepositDeadlines = async () =>
  mapDepositDeadlines(await get('depositDeadlineMonths'));
export const fetchIncomeTypes = async () => mapIncomeTypes(await get('incomeType'));
export const fetchBank = async (bankId: number) => mapBank(await get(`bank/${bankId}`));
export const fetchBanks = async () => mapBanks(await post('bank'));
export const fetchCurrencies = async () => mapCurrencies(await post('currency'));
export const fetchInterestRateTypes = async () =>
  mapInterestRateTypes(await post('interestRateType'));
export const fetchLoanTypes = async () => mapLoanTypes(await post('loanType'));
export const fetchLoans = async (filter?: OfferFilter) => mapLoans(await post('loan', filter));
export const fetchDeposits = async (filter?: OfferFilter) =>
  mapDeposits(await post('deposit', filter));
