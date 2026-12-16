import type { Deposit, Loan, Offer } from '@/api/types';

export type LoanFilters = {
  loanType: string | null;
  currency: string | null;
  rateType: string | null;
  termMonths: number | null;
  incomeSource: string | null;
  isSecured: boolean | null;
  banks: readonly string[];
};

export type DepositFilters = {
  currency: string | null;
  rateType: string | null;
  termMonths: number | null;
  isSightDeposit: boolean | null;
  banks: readonly string[];
};

export const emptyLoanFilters: LoanFilters = {
  loanType: null,
  currency: null,
  rateType: null,
  termMonths: null,
  incomeSource: null,
  isSecured: null,
  banks: [],
};

export const emptyDepositFilters: DepositFilters = {
  currency: null,
  rateType: null,
  termMonths: null,
  isSightDeposit: null,
  banks: [],
};

const matches = <Value>(selected: Value | null, actual: Value | null) =>
  selected === null || selected === actual;

const matchesBank = (banks: readonly string[], { bankName }: Offer) =>
  banks.length === 0 || (bankName !== null && banks.includes(bankName));

export function filterLoans(loans: readonly Loan[], filters: LoanFilters): Loan[] {
  return loans.filter(
    (loan) =>
      matches(filters.loanType, loan.loanType) &&
      matches(filters.currency, loan.currency) &&
      matches(filters.rateType, loan.rateType) &&
      matches(filters.incomeSource, loan.incomeSource) &&
      matches(filters.isSecured, loan.isSecured) &&
      (filters.termMonths === null ||
        (loan.maxTermMonths !== null && loan.maxTermMonths >= filters.termMonths)) &&
      matchesBank(filters.banks, loan),
  );
}

export function filterDeposits(deposits: readonly Deposit[], filters: DepositFilters): Deposit[] {
  return deposits.filter(
    (deposit) =>
      matches(filters.currency, deposit.currency) &&
      matches(filters.rateType, deposit.rateType) &&
      matches(filters.termMonths, deposit.termMonths) &&
      matches(filters.isSightDeposit, deposit.isSightDeposit) &&
      matchesBank(filters.banks, deposit),
  );
}

export function countActiveFilters(filters: LoanFilters | DepositFilters): number {
  return Object.values(filters).filter((value) =>
    Array.isArray(value) ? value.length > 0 : value !== null,
  ).length;
}
